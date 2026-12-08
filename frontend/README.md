# OCAI Awards — Frontend

Editorial-style React frontend for the OCAI Awards platform. The application is JavaScript + Vite and uses React Router, Tailwind CSS, Axios, React Hook Form, Framer Motion, Lucide, React Hot Toast, and Recharts.

## Run locally

1. Use Node.js 20 or newer.
2. From `frontend`, run `npm install`.
3. Copy `.env.example` to `.env` and configure `VITE_API_URL` (defaults to `http://localhost:3000/api`, matching the backend's current default port). Configure the backend's `CLIENT_URL` to the frontend origin (Vite defaults to `http://localhost:5173`) so credentialed CORS requests are accepted.
4. Run `npm run dev` and open the local URL printed by Vite.

Build with `npm run build`; preview the build using `npm run preview`.

## Experience and routes

- Public: `/`, `/about`, `/awards`, `/awards/:id`, `/nominate`
- Authentication: `/login`, `/register`
- User: `/dashboard`, `/nominations/:id`
- Admin: `/admin`, `/admin/awards`, `/admin/awards/create`, `/admin/awards/:id/edit`, `/admin/nominations`, `/admin/nominations/:id`, `/admin/settings`

The API client uses HTTP-only cookie credentials and never stores session tokens in browser storage. User/admin routes are presentation guards only; backend authorization remains authoritative. Frontend forms only show success after the matching API responds successfully.

## Backend integration and known gaps

The UI integrates with existing authentication, published-award listing/detail/create/update/delete, own nominations, admin dashboard, admin nomination list/detail/status, and nomination submission endpoints.

- The backend currently exposes only published awards through `GET /api/awards` and its public detail route also hides drafts/closed awards. The admin award screen can manage published entries, but cannot discover or load existing drafts/closed awards for editing.
- There is no profile update endpoint, password reset endpoint, award eligibility API, upload API, admin users API, or admin settings API. The UI shows read-only/profile and settings placeholders instead of simulating these functions.
- Contact, legal, and social destinations are lightweight placeholders pending official organization URLs.

## Brand and accessibility

The design uses midnight navy, warm ivory, restrained champagne accents, editorial serif headings, semantic page landmarks, labelled controls, keyboard-visible focus, reduced-motion support, and responsive layouts. Decorative imagery is remotely loaded from Unsplash.
