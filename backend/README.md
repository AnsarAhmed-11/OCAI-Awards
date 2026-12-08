# OCAI Awards API

Express 5 and Mongoose API for award publishing and nominations. Authentication uses a signed JWT in an HTTP-only `token` cookie, with optional Bearer token support for API clients. Public registration always creates a `user`; admin promotion is an out-of-band database operation.

## Setup

1. Install Node.js 20+ and MongoDB Atlas (or a compatible MongoDB deployment).
2. In `backend`, run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and the exact frontend origin in `CLIENT_URL`. The existing codebase uses `MONGO_URI` (not `MONGODB_URI`). Never commit `.env`.
4. Start with `npm start` (or `npm run dev` when nodemon is available through npx).

## API

Responses use the existing `{ success, ... }` convention. Auth cookies require clients to send credentials (`credentials: "include"` / Thunder Client cookie persistence). In production the cookie is Secure and HTTP-only. CORS allows the configured `CLIENT_URL` and credentials.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public, rate limited | Register name/email/password; role is never accepted |
| POST | `/api/auth/login` | Public, rate limited | Set auth cookie |
| POST | `/api/auth/logout` | Public | Clear auth cookie |
| GET | `/api/auth/me` | User | Current account |
| GET | `/api/awards?page=1&limit=10&search=&category=&year=&sortBy=createdAt&order=desc` | Public | Published awards only; paginated |
| GET | `/api/awards/:id` | Public | Published award |
| POST | `/api/awards` | Admin | Create draft award |
| PATCH | `/api/awards/:id` | Admin | Update allowed award fields including `status` |
| DELETE | `/api/awards/:id` | Admin | Delete award |
| POST | `/api/nominations` | User | Submit one nomination per award |
| GET | `/api/nominations/me` | User | List own nominations |
| GET | `/api/nominations/:id` | Owner | Read own nomination only |
| GET | `/api/admin/dashboard` | Admin | User, award, and nomination counts |
| GET | `/api/admin/nominations?page=1&limit=10&status=pending&award=<id>&search=&sortBy=createdAt&order=desc` | Admin | Filtered nomination list |
| GET | `/api/admin/nominations/:id` | Admin | Nomination with submitter and award |
| PATCH | `/api/admin/nominations/:id/status` | Admin | `{ "status": "accepted", "adminRemarks": "..." }` or `rejected` |

Nomination body: `{ "award": "<award-id>", "nomineeName": "Name", "nomineeEmail": "person@example.com", "organization": "Organization", "reason": "Why they deserve recognition" }`. The server supplies `submittedBy`. Award body requires `title`, `description`, `category`, integer `year`, and unique `slug`; optional fields are `image` and `nominationDeadline` (ISO date). Awards start as drafts; an admin publishes by PATCHing `{"status":"published"}`.

## Admin setup

There is deliberately no public admin registration or promotion endpoint. Promote a trusted account only through an authenticated, controlled Atlas administration session, for example:

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Use the exact normalized email and verify the matched account before modifying production data. Do not expose database credentials or this operation through the application.

## Thunder Client smoke workflow

Set a collection variable `baseUrl` to `http://localhost:3000`. Register/login as a normal user to persist the cookie; register a second account for ownership checks. Use an existing controlled admin account (promote via the procedure above), then log in as that account for admin requests.

| # | Request | Auth | Expected |
| --- | --- | --- | --- |
| 1 | POST `/api/auth/register` with `{ "name":"A User", "email":"a@example.com", "password":"StrongPass123" }` | No | 201; user, no hash |
| 2 | Repeat request 1 | No | 409 duplicate email |
| 3 | POST `/api/auth/login` with valid credentials | No | 200; cookie set |
| 4 | POST `/api/auth/login` with wrong password | No | 401 generic invalid credentials |
| 5 | GET `/api/auth/me` | User | 200 current user |
| 6 | POST `/api/auth/logout`, then GET `/api/auth/me` | User then none | 200 then 401 |
| 7 | POST `/api/nominations` without login | No | 401 |
| 8 | GET `/api/admin/dashboard` as normal user | User | 403 |
| 9 | POST `/api/awards` with required award body | Admin | 201 draft |
| 10 | PATCH `/api/awards/:id` with `{ "title":"Updated title" }` | Admin | 200 |
| 11 | PATCH `/api/awards/:id` with `{ "status":"published" }` | Admin | 200 |
| 12 | GET `/api/awards?category=Technology&year=2026&page=1&limit=10` | No | 200 published results and pagination |
| 13 | GET `/api/awards/:id` | No | 200 published award |
| 14 | POST `/api/nominations` with nomination body above | User | 201 pending |
| 15 | Repeat request 14 | User | 409 duplicate |
| 16 | POST nomination with `award:"bad-id"` | User | 400 |
| 17 | Submit nomination for draft award | User | 404 |
| 18 | Submit nomination for published award with past deadline | User | 400 |
| 19 | GET `/api/nominations/me` | User | 200 own nominations |
| 20 | GET `/api/nominations/:another-users-id` | Different user | 404 |
| 21 | GET `/api/admin/dashboard` | Admin | 200 including published/draft totals |
| 22 | GET `/api/admin/nominations?status=pending&search=Name&page=1` | Admin | 200 filtered results |
| 23 | PATCH `/api/admin/nominations/:id/status` with `{ "status":"accepted", "adminRemarks":"..." }` | Admin | 200 populated nomination |
| 24 | PATCH same endpoint with `{ "status":"rejected" }` | Admin | 200 |
| 25 | GET `/api/awards?search=award&sortBy=title&order=asc&limit=5` | No | 200 bounded, searched results |

## Security notes

Helmet, bounded JSON/urlencoded bodies, CORS credentials, global and auth rate limits, HTTP-only JWT cookies, role checks, allowlisted award updates, ID validation, duplicate-key conflict handling, and production-safe error messages are enabled. No frontend CSRF token mechanism is present; if deploying cross-site cookies, configure `SameSite=None; Secure` together with an explicit CSRF defense. Do not expose stack traces or secrets in logs.
