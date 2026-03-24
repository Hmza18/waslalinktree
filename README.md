# Wasla — link-in-bio

A full-stack **link-in-bio** app: public profile pages, a dashboard to edit your profile and links, contact messages, and optional paid upgrades via Stripe. The UI is a React (Vite) client; the API is Express with SQLite.

## Stack

- **Client:** React 18, React Router, Vite, Framer Motion, `@dnd-kit` for drag-and-drop
- **Server:** Express, `sqlite` / `sqlite3`, JWT auth, Stripe Checkout

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (recommended)

## Setup

1. **Clone the repository** and install dependencies from the repo root:

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

2. **Server environment** — copy the example env file and add your values (Stripe is required for payments):

   Copy `server/.env.example` to `server/.env`, then edit `server/.env` and set at least `STRIPE_SECRET_KEY` and `CLIENT_URL` for checkout redirects.

3. **Client** — for local dev, the Vite dev server proxies API calls; you usually do not need `client/.env`. If the UI and API run on different hosts, set `VITE_API_BASE` (see `client/.env.example`).

## Run locally

From the **repository root**, start the API and the Vite dev server together:

```bash
npm run dev
```

- Client: [http://localhost:5173](http://localhost:5173) (default Vite port)
- API: [http://localhost:3001](http://localhost:3001)

Other useful scripts:

| Command | Description |
|--------|-------------|
| `npm run dev:client` | Frontend only |
| `npm run dev:server` | Backend only |
| `npm run build` | Production build of the client (`client/dist`) |

The SQLite database file is created under `server/data/` on first run.

## License

Private / all rights reserved unless you add an explicit license.
