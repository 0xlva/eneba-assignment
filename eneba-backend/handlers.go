package main

import (
	"cmp"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"slices"
	"strconv"
	"strings"
)

func (s *server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/homepage/blocks", s.blocks)
	mux.HandleFunc("GET /api/products", s.listProducts)
	mux.HandleFunc("GET /api/products/{slug}", s.getProduct)
	mux.HandleFunc("POST /api/auth/register", s.register)
	mux.HandleFunc("POST /api/auth/login", s.login)
	mux.HandleFunc("GET /api/auth/me", s.auth(s.me))
	mux.HandleFunc("POST /api/orders", s.auth(s.createOrder))
	mux.HandleFunc("GET /api/orders/me", s.auth(s.myOrders))
	return mux
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func serverError(w http.ResponseWriter, err error) {
	log.Print(err)
	writeError(w, http.StatusInternalServerError, "internal error")
}

func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	if !strings.HasPrefix(r.Header.Get("Content-Type"), "application/json") {
		writeError(w, http.StatusUnsupportedMediaType, "expected application/json")
		return false
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<16)).Decode(v); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON")
		return false
	}
	return true
}

func (s *server) blocks(w http.ResponseWriter, r *http.Request) {
	blocks, err := s.store.Blocks()
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, blocks)
}

func minPrice(p Product) float64 {
	if len(p.Offers) == 0 {
		return 0
	}
	return slices.MinFunc(p.Offers, func(a, b Offer) int { return cmp.Compare(a.Price, b.Price) }).Price
}

// GET /api/products?search=&platform=&region=&type=&maxPrice=&sort=price_asc|price_desc
func (s *server) listProducts(w http.ResponseWriter, r *http.Request) {
	products, err := s.store.Products()
	if err != nil {
		serverError(w, err)
		return
	}
	q := r.URL.Query()
	maxPrice, _ := strconv.ParseFloat(q.Get("maxPrice"), 64)
	matches := func(filter, value string) bool {
		return filter == "" || filter == "ALL" || filter == value
	}

	out := []Product{}
	for _, p := range searchByName(products, q.Get("search")) {
		if matches(q.Get("platform"), p.Platform) &&
			matches(q.Get("region"), p.Region) &&
			matches(q.Get("type"), p.Type) &&
			(maxPrice <= 0 || minPrice(p) <= maxPrice) {
			out = append(out, p)
		}
	}
	switch q.Get("sort") {
	case "price_asc":
		slices.SortStableFunc(out, func(a, b Product) int { return cmp.Compare(minPrice(a), minPrice(b)) })
	case "price_desc":
		slices.SortStableFunc(out, func(a, b Product) int { return cmp.Compare(minPrice(b), minPrice(a)) })
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) getProduct(w http.ResponseWriter, r *http.Request) {
	products, err := s.store.Products()
	if err != nil {
		serverError(w, err)
		return
	}
	for _, p := range products {
		if p.Slug == r.PathValue("slug") {
			writeJSON(w, http.StatusOK, p)
			return
		}
	}
	writeError(w, http.StatusNotFound, "product not found")
}

func (s *server) me(w http.ResponseWriter, r *http.Request, userID int64) {
	user, err := s.store.UserByID(userID)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "not signed in")
		return
	}
	writeJSON(w, http.StatusOK, user)
}

func (s *server) createOrder(w http.ResponseWriter, r *http.Request, userID int64) {
	var body struct {
		Items []OrderLine `json:"items"`
	}
	if !decode(w, r, &body) {
		return
	}
	if len(body.Items) == 0 || len(body.Items) > 50 {
		writeError(w, http.StatusBadRequest, "order needs 1-50 items")
		return
	}
	for _, line := range body.Items {
		if line.Quantity < 1 || line.Quantity > 10 {
			writeError(w, http.StatusBadRequest, "quantity must be 1-10")
			return
		}
	}
	order, err := s.store.CreateOrder(userID, body.Items)
	switch {
	case errors.Is(err, errBadItem):
		writeError(w, http.StatusBadRequest, err.Error())
	case err != nil:
		serverError(w, err)
	default:
		writeJSON(w, http.StatusCreated, order)
	}
}

func (s *server) myOrders(w http.ResponseWriter, r *http.Request, userID int64) {
	orders, err := s.store.Orders(userID)
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, orders)
}
