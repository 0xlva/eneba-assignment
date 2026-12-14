# Task

A Eneba internship assignment task with React frontend and REST API written in Go.

It takes no real payments and issues only random demo keys.

## Features

- Home page with a hero banner, promo panels and product carousels
- Search by name that tolerates typos and partial words
- Store filters: price, region, product type and platform, with counts
- Product pages with offers from several sellers
- Cart, checkout and order history with digital keys
- Favourites, saved in the browser
- Registration and login with JWT

## Tech stack

| Part     | Tools                                                                          |
| -------- | ------------------------------------------------------------------------------ |
| Frontend | React, TypeScript, Vite, React Router, Tailwind CSS, lucide-react, react-icons |
| Backend  | Go (standard `net/http`), JWT, bcrypt                                          |
| Database | SQLite, embedded through `modernc.org/sqlite`                                  |

## Requirements

- Go 1.24 or newer
- Node.js 20.19 or newer

No separate database server is needed.

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env     # then set JWT_SECRET
go mod tidy
go run .
```

The API starts on http://localhost:8080. On the first run it creates `store.db` and fills it from `seed.json`.

### 2. Frontend

In the frontend folder (the one with `package.json`), check that `vite.config.ts` forwards API calls to the backend:

```ts
server: {
  proxy: { "/api": "http://localhost:8080" },
},
```

Then run:

```bash
npm install
npm run dev
```

Open the address Vite prints, usually http://localhost:5173.

## Configuration

Set these in `backend/.env`. Variables already set in the terminal take priority.

| Variable              | Required        | Default              | Description                                                       |
| --------------------- | --------------- | -------------------- | ----------------------------------------------------------------- |
| `JWT_SECRET`          | recommended     | random on each start | At least 32 characters. Without it, restarting signs everyone out |
| `ADDR`                | no              | `:8080`              | Address the API listens on                                        |
| `DB_PATH`             | no              | `store.db`           | Database file                                                     |
| `STEAMGRIDDB_API_KEY` | only for covers |                      | Used by `scripts/fetch_covers.py`                                 |

Never commit `.env`.

## API

Send `Authorization: Bearer <token>` to the routes that need sign-in.

| Method | Path                   | Sign-in | Description                                 |
| ------ | ---------------------- | ------- | ------------------------------------------- |
| GET    | `/api/homepage/blocks` | no      | Banner, promos and carousels                |
| GET    | `/api/products`        | no      | Product list                                |
| GET    | `/api/products/{slug}` | no      | One product                                 |
| POST   | `/api/auth/register`   | no      | `{username, email, password}`               |
| POST   | `/api/auth/login`      | no      | `{email, password}`                         |
| GET    | `/api/auth/me`         | yes     | Current user                                |
| POST   | `/api/orders`          | yes     | `{items: [{productId, offerId, quantity}]}` |
| GET    | `/api/orders/me`       | yes     | Your orders                                 |

`/api/products` accepts `search`, `platform`, `region`, `type`, `maxPrice` and `sort` (`price_asc` or `price_desc`).

Passwords must be 8-72 characters. Order prices always come from the database, never from the browser. Errors are returned as `{"error": "..."}`.

## Data

Products, homepage blocks and promos are defined in `backend/seed.json`. Product and seller data is made up.

The seed only fills empty tables, so editing `seed.json` does not change an existing database. To reload everything, stop the API, delete `store.db` and start it again. **This also deletes accounts and orders.**

## Limitations

- Payment is simulated and orders are free
- No login rate limiting
- Favourites and cart extras are not tied to an account
- Social login buttons and discount codes are placeholders
- The JWT is stored in `localStorage`
- Images belong to their owners; replace them before any public or commercial use
