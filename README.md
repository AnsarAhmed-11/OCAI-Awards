# OCAI Awards 2026

Full-stack MERN awards and nominations platform for the IDIAONE internal assessment.

## Features

- Cookie-based JWT authentication with user/admin roles.
- Published public awards and protected admin award management.
- Nomination workflow with unique IDs, duplicate protection, two-category limits, guardian validation, and admin remarks.
- Admin dashboard, nomination review, and paginated user administration.

## Stack and structure

The `backend/` directory contains the Express 5 API, Mongoose models, controllers, routes, and security middleware. The `frontend/` directory contains the Vite React application, services, routes, and responsive UI.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and `CLIENT_URL`.
2. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.
3. Install and run the API: `cd backend; npm install; npm run dev`.
4. Install and run the UI in another terminal: `cd frontend; npm install; npm run dev`.

Never commit `.env` files or real user data. Use a separate fictional MongoDB database for tests.

## Verification

- Backend syntax: `cd backend; Get-ChildItem -Recurse -Filter *.js | % { node --check $_.FullName }`
- Frontend lint: `cd frontend; npm run lint`
- Frontend build: `cd frontend; npm run build`
- Backend tests: `cd backend; npm test`

## Documentation

- [API documentation](./docs/API_DOCUMENTATION.md)
- [Database schema](./docs/DATABASE_SCHEMA.md)

For the demonstration video, record the local application workflow and add the final hosted link here after publishing it; no video URL is assumed by this repository.
