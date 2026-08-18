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
| `VITE_API_BASE_URL` | Optional API URL for a separately hosted API; leave unset for local development and the single-project Vercel deployment. |

Test owner credentials are `admin` / `roofing2026!` unless overridden in `.env`. Run `npm test` to execute calculator tests.

## Deployment

Deploy as one Vercel project from the repository root. The root `vercel.json` installs both workspaces, builds `client/dist`, serves the React app, and routes `/api/*` to the serverless Express adapter in `api/index.js`. Do not set Vercel's Root Directory to `client` or `server`.

In Vercel Project Settings → Environment Variables, add `DATABASE_URL` (the seeded Neon URL), `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `NODE_ENV=production`. Redeploy after saving variables. The same deployment serves the estimator at `/` and owner panel at `/admin`.
