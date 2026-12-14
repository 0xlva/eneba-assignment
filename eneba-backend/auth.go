package main

import (
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type credentials struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

// Compared against when the email is unknown, so both failures take as long.
var dummyHash, _ = bcrypt.GenerateFromPassword([]byte("not-a-password"), bcrypt.DefaultCost)

func (s *server) register(w http.ResponseWriter, r *http.Request) {
	var c credentials
	if !decode(w, r, &c) {
		return
	}
	c.Email = strings.ToLower(strings.TrimSpace(c.Email))
	c.Username = strings.TrimSpace(c.Username)
	if a, err := mail.ParseAddress(c.Email); err != nil || a.Address != c.Email {
		writeError(w, http.StatusBadRequest, "invalid email")
		return
	}
	if c.Username == "" || len(c.Password) < 8 || len(c.Password) > 72 {
		writeError(w, http.StatusBadRequest, "username required, password must be 8-72 characters")
		return
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(c.Password), bcrypt.DefaultCost)
	if err != nil {
		serverError(w, err)
		return
	}
	user, err := s.store.CreateUser(c.Username, c.Email, hash)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			writeError(w, http.StatusConflict, "email already registered")
		} else {
			serverError(w, err)
		}
		return
	}
	s.issueToken(w, http.StatusCreated, user)
}

func (s *server) login(w http.ResponseWriter, r *http.Request) {
	var c credentials
	if !decode(w, r, &c) {
		return
	}
	user, hash, err := s.store.UserByEmail(strings.ToLower(strings.TrimSpace(c.Email)))
	if err != nil {
		hash = dummyHash
	}
	if bcrypt.CompareHashAndPassword(hash, []byte(c.Password)) != nil || err != nil {
		writeError(w, http.StatusUnauthorized, "wrong email or password")
		return
	}
	s.issueToken(w, http.StatusOK, user)
}

func (s *server) issueToken(w http.ResponseWriter, status int, user User) {
	// email and username let the frontend show who is signed in.
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":      strconv.FormatInt(user.ID, 10),
		"email":    user.Email,
		"username": user.Username,
		"exp":      time.Now().Add(24 * time.Hour).Unix(),
	}).SignedString(s.secret)
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, status, map[string]any{"token": token, "user": user})
}

// auth rejects requests without a valid token and passes on the user id.
func (s *server) auth(next func(http.ResponseWriter, *http.Request, int64)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		raw, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		var claims jwt.RegisteredClaims
		if ok {
			_, err := jwt.ParseWithClaims(raw, &claims,
				func(*jwt.Token) (any, error) { return s.secret, nil },
				jwt.WithValidMethods([]string{"HS256"}), jwt.WithExpirationRequired())
			ok = err == nil
		}
		id, err := strconv.ParseInt(claims.Subject, 10, 64)
		if !ok || err != nil {
			writeError(w, http.StatusUnauthorized, "not signed in")
			return
		}
		next(w, r, id)
	}
}
