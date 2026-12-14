package main

import (
	"crypto/rand"
	"log"
	"net/http"
	"os"
	"time"
)

type server struct {
	store  *Store
	secret []byte
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func main() {
	if err := loadEnv(".env"); err != nil {
		log.Fatalf(".env: %v", err)
	}

	store, err := openStore(env("DB_PATH", "store.db"))
	if err != nil {
		log.Fatalf("database: %v", err)
	}

	secret := []byte(os.Getenv("JWT_SECRET"))
	if len(secret) == 0 {
		log.Print("JWT_SECRET not set: using a random one, logins reset on restart")
		secret = make([]byte, 32)
		rand.Read(secret)
	} else if len(secret) < 32 {
		log.Fatal("JWT_SECRET must be at least 32 characters")
	}

	s := &server{store: store, secret: secret}
	srv := &http.Server{
		Addr:         env("ADDR", ":8080"),
		Handler:      s.routes(),
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
	}
	log.Printf("listening on %s", srv.Addr)
	log.Fatal(srv.ListenAndServe())
}
