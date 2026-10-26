
# Village Asset Mapping System

The React app uses the separate Express API for public assets and statistics, manager sign-in, and protected asset changes. Configure the API base URL with `VITE_API_BASE_URL` in the root `.env` (default: `http://localhost:4000/api`). The browser sends credentials for the API's HttpOnly session cookie. Do not put database or server secrets in frontend environment variables.

## Run locally

Use Node.js 20 or newer. In the repository root, install dependencies and start Vite:

```sh
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`. In a second terminal:

```sh
cd backend
npm install
Copy-Item .env.example .env   # PowerShell
npm run hash-password
npm run dev
```

On macOS or Linux, use `cp .env.example .env`. Set the printed scrypt hash in `MANAGER_PASSWORD_HASH` and set `SESSION_SECRET` to a unique random value of at least 32 characters. `FRONTEND_ORIGINS` must list the exact frontend origin. The backend runs on `http://localhost:4000` by default. Restart it after editing `.env`.

The current backend repository and sessions are in memory. Records and active sessions reset when the API restarts. Supabase is the selected future persistence direction, but no Supabase project or database is connected by this integration phase.

## API and checks

The frontend centralizes calls in `src/services/assetService.js` and adapts API fields such as `address` and `villageName` for the existing UI. Public browse, detail, dashboard statistics, and map data need no login. Asset changes require a backend-verified session with `assets:manage` permission.

Run the backend API integration tests from the repository root:

```sh
cd backend
npm test
```

See [backend/README.md](backend/README.md) for endpoint details, auth setup, and sample API requests.
# village_asset

