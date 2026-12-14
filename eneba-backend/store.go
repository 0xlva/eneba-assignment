package main

import (
	"crypto/rand"
	"database/sql"
	_ "embed"
	"encoding/base32"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

//go:embed seed.json
var seedJSON []byte

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, username TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE, password_hash BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS blocks (
  position INTEGER PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS promos (
  id TEXT PRIMARY KEY, block_id TEXT NOT NULL,
  position INTEGER NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL, data TEXT NOT NULL);`

var errBadItem = errors.New("unknown product or offer")

type Store struct{ db *sql.DB }

func openStore(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path+"?_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(schema); err != nil {
		return nil, err
	}
	s := &Store{db}
	if err := s.seed(); err != nil {
		return nil, err
	}
	return s, s.seedPromos()
}

// seed fills an empty database from seed.json.
func (s *Store) seed() error {
	var count int
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM products`).Scan(&count); err != nil || count > 0 {
		return err
	}
	var seed struct {
		Products []Product       `json:"products"`
		Blocks   []HomepageBlock `json:"blocks"`
	}
	if err := json.Unmarshal(seedJSON, &seed); err != nil {
		return err
	}
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, p := range seed.Products {
		data, _ := json.Marshal(p)
		if _, err := tx.Exec(`INSERT INTO products VALUES (?, ?, ?)`, p.ID, p.Slug, data); err != nil {
			return err
		}
	}
	for i, b := range seed.Blocks {
		data, _ := json.Marshal(b)
		if _, err := tx.Exec(`INSERT INTO blocks VALUES (?, ?)`, i, data); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// seedPromos is separate from seed, so databases that already
// hold products also get the promos.
func (s *Store) seedPromos() error {
	var count int
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM promos`).Scan(&count); err != nil || count > 0 {
		return err
	}
	var seed struct {
		Promos map[string][]Promo `json:"promos"` // keyed by block id
	}
	if err := json.Unmarshal(seedJSON, &seed); err != nil {
		return err
	}
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for blockID, promos := range seed.Promos {
		for i, p := range promos {
			data, err := json.Marshal(p)
			if err != nil {
				return err
			}
			if _, err := tx.Exec(`INSERT INTO promos VALUES (?, ?, ?, ?)`, p.ID, blockID, i, data); err != nil {
				return err
			}
		}
	}
	return tx.Commit()
}

// queryJSON decodes a single JSON column from every row.
func queryJSON[T any](db *sql.DB, query string, args ...any) ([]T, error) {
	rows, err := db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []T{} // encodes as [] rather than null
	for rows.Next() {
		var data []byte
		var v T
		if err := rows.Scan(&data); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(data, &v); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (s *Store) Products() ([]Product, error) {
	return queryJSON[Product](s.db, `SELECT data FROM products ORDER BY rowid`)
}

func (s *Store) Blocks() ([]HomepageBlock, error) {
	blocks, err := queryJSON[HomepageBlock](s.db, `SELECT data FROM blocks ORDER BY position`)
	if err != nil {
		return nil, err
	}
	for i := range blocks {
		blocks[i].Promos, err = queryJSON[Promo](s.db,
			`SELECT data FROM promos WHERE block_id = ? ORDER BY position`, blocks[i].ID)
		if err != nil {
			return nil, err
		}
	}
	return blocks, nil
}

func (s *Store) Orders(userID int64) ([]Order, error) {
	return queryJSON[Order](s.db, `SELECT data FROM orders WHERE user_id = ? ORDER BY created_at DESC, rowid DESC`, userID)
}

func (s *Store) CreateUser(username, email string, hash []byte) (User, error) {
	res, err := s.db.Exec(`INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`, username, email, hash)
	if err != nil {
		return User{}, err
	}
	id, err := res.LastInsertId()
	return User{id, username, email}, err
}

func (s *Store) UserByEmail(email string) (u User, hash []byte, err error) {
	err = s.db.QueryRow(`SELECT id, username, email, password_hash FROM users WHERE email = ?`, email).
		Scan(&u.ID, &u.Username, &u.Email, &hash)
	return
}

func (s *Store) UserByID(id int64) (u User, err error) {
	err = s.db.QueryRow(`SELECT id, username, email FROM users WHERE id = ?`, id).
		Scan(&u.ID, &u.Username, &u.Email)
	return
}

func randomCode(n int) string {
	b := make([]byte, n)
	rand.Read(b)
	return base32.StdEncoding.EncodeToString(b)[:n]
}

// CreateOrder prices every line from the database, never from the client.
// There is no payment step yet, and the keys are randomly generated demo keys.
func (s *Store) CreateOrder(userID int64, lines []OrderLine) (Order, error) {
	products, err := s.Products()
	if err != nil {
		return Order{}, err
	}
	byID := map[string]Product{}
	for _, p := range products {
		byID[p.ID] = p
	}

	now := time.Now().UTC()
	order := Order{
		ID:        "ORD-" + randomCode(10),
		CreatedAt: now.Format("2006-01-02T15:04:05.000Z"),
		Status:    "COMPLETED",
	}
	var cents int64
	for _, line := range lines {
		p := byID[line.ProductID]
		var offer *Offer
		for i := range p.Offers {
			if p.Offers[i].ID == line.OfferID {
				offer = &p.Offers[i]
			}
		}
		if offer == nil {
			return Order{}, fmt.Errorf("%w: %s / %s", errBadItem, line.ProductID, line.OfferID)
		}
		for range line.Quantity {
			order.Items = append(order.Items, OrderItem{
				ProductID: p.ID, ProductTitle: p.Title, Platform: p.Platform,
				SellerName: offer.SellerName, PricePaid: offer.Price,
				DigitalKey: strings.Join([]string{randomCode(5), randomCode(5), randomCode(5)}, "-"),
			})
			cents += int64(math.Round(offer.Price * 100))
		}
	}
	order.Total = float64(cents) / 100

	data, err := json.Marshal(order)
	if err != nil {
		return Order{}, err
	}
	_, err = s.db.Exec(`INSERT INTO orders VALUES (?, ?, ?, ?)`, order.ID, userID, order.CreatedAt, data)
	return order, err
}
