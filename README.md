# Northline Roofing Estimator

A configuration-driven roofing lead estimator with a public mobile-first wizard and an authenticated owner workspace. Questions, labels, selectable options, rates, and multipliers are read from PostgreSQL at runtime. Pricing happens only in the API.

## Run locally

Prerequisites: Node 18+ and a PostgreSQL database. A local PostgreSQL 14+ instance or a free hosted Neon database both work.

1. Create a database named `northline_roofing`, or create a free Neon project and copy its connection string from the **Connect** dialog.
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Run `npm install` at the root, then `npm install --prefix server` and `npm install --prefix client`.
4. Run `npm run db:seed` to create the schema and load the provided configuration and historical leads.
5. Run `npm run dev`, then open `http://localhost:5173` for the estimator or `http://localhost:5173/admin` for the owner panel.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long private string used to sign owner sessions |
| `ADMIN_USERNAME` | Owner sign-in name |
| `ADMIN_PASSWORD` | Owner sign-in password |
| `CLIENT_ORIGIN` | Browser origin allowed by the API (local default: `http://localhost:5173`) |
| `PORT` | API port (default: `4000`) |

Test owner credentials are `admin` / `roofing2026!` unless overridden in `.env`. Run `npm test` to execute calculator tests.

## Deployment

The repository includes `render.yaml` for a single-service deployment. It builds the React app and has Express serve the generated files and API from one URL, which avoids cross-origin setup in production.

1. Push this folder to a GitHub repository.
2. In Render, choose **New → Blueprint** and select that repository.
3. Provide `DATABASE_URL` from Neon and set a private `ADMIN_PASSWORD`.
4. Deploy, then run `npm run db:seed` locally once against the same Neon database if it was not seeded already.

Use the generated Render URL for both the public estimator and `/admin` owner-panel URL. A live URL is intentionally not claimed here because deployment requires access to the applicant's hosting account.
