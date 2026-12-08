# API documentation

All endpoints are prefixed with `/api`. Authentication uses an HTTP-only `token` cookie; an `Authorization: Bearer <token>` header is also accepted.

## Authentication

`POST /auth/register` `{ name, email, password }` · `POST /auth/login` `{ email, password }` · `POST /auth/logout` · `GET /auth/me`

## Public awards

`GET /awards` and `GET /awards/:id` return published awards only. Supported list query parameters include `page`, `limit`, `search`, `category`, `year`, `sortBy`, and `order`.

## User nominations

`POST /nominations` requires `award`, `nominationType`, `nomineeName`, `nomineeEmail`, `nomineeAge`, `mobileNumber`, `biography`, and (for ages 8–17) `guardian: { name, relationship, mobileNumber, email }`. Optional `socialMediaUrl` is validated as HTTP(S).

`GET /nominations/me` lists the authenticated user's nominations. `GET /nominations/:id` enforces ownership.

## Admin

All admin routes require an authenticated admin account.

- `GET /admin/dashboard`
- `GET /admin/nominations`, `GET /admin/nominations/:id`
- `PATCH /admin/nominations/:id/status` with `{ status: "pending"|"accepted"|"rejected", adminRemarks }`; remarks are required for accepted/rejected decisions.
- `GET /admin/awards`, `GET /admin/awards/:id`, `POST /admin/awards`, `PATCH /admin/awards/:id`, `DELETE /awards/:id`
- `GET /admin/users`, `GET /admin/users/:id`

List endpoints support server-side pagination; invalid ObjectIds return 400, duplicate records return 409, and authorization failures return 401/403.
