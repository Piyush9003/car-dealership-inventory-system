# Car Dealership Inventory — Backend API

Node.js + TypeScript + Express REST API, backed by a real SQLite database
(`better-sqlite3`), with JWT authentication and a Jest/Supertest test suite
built test-first.

## Stack
- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Database:** SQLite (file-based, via `better-sqlite3`) — schema in
  `src/db/database.ts`, two tables: `users`, `vehicles`
- **Auth:** JWT (`jsonwebtoken`) + bcrypt password hashing
- **Testing:** Jest + Supertest, 25 tests across auth, vehicle CRUD/search,
  and inventory (purchase/restock) behavior

## Setup

```bash
cd backend
npm install
cp .env.example .env      # set a real JWT_SECRET before deploying
npm run dev                # http://localhost:4000
```

## Running tests

```bash
npm test              # runs the full suite against ./data/test.db
npm run test:coverage # same, with a coverage report
```

Tests run with `NODE_ENV=test`, which points the app at a separate SQLite
file (`data/test.db`) that every test file wipes and reseeds via
`resetDatabase()`. This is a real database connection end-to-end (not a
mocked or in-memory stand-in), just isolated from your dev data.

## TDD approach

Each endpoint group has its own test file, written to describe the
contract first (status codes, response shape, authorization behavior)
before the implementation was finalized:
- `tests/auth.test.ts` — register/login, validation, protected-route guarding
- `tests/vehicles.test.ts` — CRUD, search filters, admin-only delete
- `tests/inventory.test.ts` — purchase (stock decrement, out-of-stock 409)
  and restock (admin-only, positive-quantity validation)

Suggested Red→Green→Refactor commit sequence for this codebase:
1. `test(auth): add register/login contract tests` (red)
2. `feat(auth): implement register/login to satisfy tests` (green)
3. `refactor(auth): extract toPublicUser helper` (refactor)
   ...repeated per feature (vehicles CRUD, search, purchase, restock).

## API reference

All routes are prefixed with `/api`. Vehicle routes require
`Authorization: Bearer <token>`; delete and restock additionally require
an admin account.

| Method | Path                          | Auth        | Description                          |
|--------|-------------------------------|-------------|--------------------------------------|
| POST   | `/auth/register`              | —           | Create an account, returns JWT        |
| POST   | `/auth/login`                 | —           | Log in, returns JWT                   |
| GET    | `/vehicles`                   | user        | List all vehicles                     |
| GET    | `/vehicles/search`            | user        | Filter by make/model/category/price   |
| POST   | `/vehicles`                   | user        | Add a vehicle                         |
| PUT    | `/vehicles/:id`                | user        | Update a vehicle (partial)            |
| DELETE | `/vehicles/:id`                | admin       | Delete a vehicle                      |
| POST   | `/vehicles/:id/purchase`       | user        | Decrement quantity by 1               |
| POST   | `/vehicles/:id/restock`        | admin       | Increment quantity by `{ quantity }`  |

Note: `POST /auth/register` accepts an optional `role` field
(`"admin"` or `"customer"`) for demo/seeding convenience — lock this
down behind a proper admin-provisioning flow before shipping to
production.

## Git / AI-usage convention

Commits that used AI assistance carry a co-author trailer:

```
feat(inventory): add purchase/restock endpoints with stock validation

Co-authored-by: Claude <noreply@anthropic.com>
```
