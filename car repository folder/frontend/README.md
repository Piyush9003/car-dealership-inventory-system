# Ironhide Motors — Dealership Inventory Frontend

React 18 + Vite + Tailwind single-page app for the Car Dealership Inventory
System kata. Talks to the backend REST API for auth and vehicle inventory.

## Design language
"Showroom floor" theme: charcoal background, racing-red primary actions,
steel-blue secondary accents, and an odometer-style rolling digit counter
("Units on lot") as the signature visual element. Type pairs a condensed
display face (Oswald, used for signage-style headings and labels) with
Inter for body copy and JetBrains Mono for prices/stock/VIN-style numerals.

## Setup

```bash
cd frontend
npm install
cp .env.example .env   # point VITE_API_URL at your backend
npm run dev
```

The dev server proxies `/api/*` to `http://localhost:4000` by default
(see `vite.config.js`), so you can also leave `VITE_API_URL` unset while
developing against a local backend on that port.

## Structure

```
src/
  api/client.js            axios instance + typed request helpers
  context/AuthContext.jsx  JWT/session state, login/register/logout
  components/
    Navbar.jsx              top nav + Odometer signature element
    Odometer.jsx            rolling-digit stock counter
    SearchFilters.jsx        make/model/category/price-range search bar
    VehicleCard.jsx          showroom card: price, stock, purchase, admin actions
    VehicleForm.jsx           add/edit modal (admin)
    ProtectedRoute.jsx        route guard for authenticated pages
  pages/
    Login.jsx / Register.jsx
    Dashboard.jsx             fetches inventory, wires up all CRUD/purchase actions
  App.jsx                    route table
  main.jsx                   app bootstrap (Router + AuthProvider)
```

## Git / AI-usage convention

Per the kata's transparency requirement, commits that used AI assistance
carry a co-author trailer, e.g.:

```
feat(frontend): add odometer-style stock counter to navbar

Co-authored-by: Claude <noreply@anthropic.com>
```
