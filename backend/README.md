# Village Asset Mapping API

This is a separate Node.js and Express application in `/backend`. It provides the REST API for the existing frontend. Use its in-memory adapter for development, or Supabase for durable asset storage and Supabase Auth manager sign-in.

## Requirements

- Node.js 22 or newer
- pnpm or npm

## Install and configure

From this directory:

```sh
pnpm install
```

On Windows PowerShell, create the local environment file with `Copy-Item .env.example .env`. On macOS or Linux, use `cp .env.example .env`.

For in-memory mode, edit `.env`, set `SESSION_SECRET` to a unique random value (at least 32 characters), set `MANAGER_USERNAME`, and generate a password hash. For example, generate the session secret with Node:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Generate the manager password hash in an interactive terminal:

```sh
pnpm run hash-password
```

The password is typed without echo and the command prints a scrypt hash. Copy only that hash into `MANAGER_PASSWORD_HASH` in `.env`. Passwords are never stored in plaintext. The hash command requires a password of at least 12 characters. Supabase mode uses Supabase Auth users instead; this local manager hash is ignored in that mode.

`FRONTEND_ORIGINS` is a comma-separated allowlist. The example permits the Vite development origins. Change it to the exact HTTPS origin(s) when deploying. In production, `Secure` cookies are enabled, so serve the API over HTTPS.

## Connect Supabase

1. In Supabase, open **SQL Editor → New query** and run [`supabase/migrations/202610260001_initial_village_assets.sql`](supabase/migrations/202610260001_initial_village_assets.sql). It creates villages, categories, assets, manager profiles, indexes, public read rules, manager-only write rules, and illustrative demo rows. The seeded map coordinates are not verified real locations.
2. In **Authentication → Users**, create a manager user with the email and password they will use on the app's sign-in page. Never send the password to anyone. The migration automatically creates an empty profile for a new Auth user.
3. In **SQL Editor**, grant that account the asset-management permission. Replace the example email with the manager email used in step 2:

   ```sql
   update public.profiles
   set permissions = array['assets:manage']
   where email = 'manager@example.com';
   ```

   Confirm that exactly one row was updated. This permission is checked by both Express and Supabase Row Level Security.
4. In `backend/.env`, set `STORAGE_ADAPTER=supabase`. Make sure `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_JWKS_URL` match this project. Restart the backend; `GET /api/health` should report `storage: "supabase"`.

Do not add a Supabase secret/service key for this setup. The backend verifies Supabase Auth tokens and makes user-scoped database requests, so RLS applies. The publishable key and JWKS URL belong only in the backend environment in this architecture; none of the backend variables are frontend secrets to copy into the Vite app.

The migration seeds the same demo assets shown in the current frontend. It can be applied once to an empty project; do not run it against a project containing real assets without first reviewing the seed rows and migration effects. Use additional migrations for future schema changes.

## Start and test

```sh
pnpm start
pnpm dev
pnpm test
```

The API listens on port 4000 by default. Set `PORT` in `.env` to change it. Tests use only a temporary local server and an isolated in-memory adapter.

## Authentication and authorization

Public `GET` routes do not need a session. `POST`, `PATCH`, and `DELETE` asset routes require the `assets:manage` permission. In Supabase mode, sign-in uses Supabase Auth; access and refresh tokens are held in HttpOnly, SameSite=Strict cookies, and the backend refreshes sessions when needed. The browser cannot read those cookies from JavaScript. Cookies are marked Secure in production. In-memory mode keeps the original single manager login and sessions reset on restart. `POST /api/auth/logout` signs out; `GET /api/auth/me` returns the account and permissions.

Login is limited to five attempts per IP per 15 minutes. Security headers are applied with Helmet, JSON bodies are limited to 100 KB, and browser origins are restricted by `FRONTEND_ORIGINS`. State-changing requests with an Origin header are checked against that allowlist.

Before production, confirm Auth email/password policies, configure HTTPS and exact CORS origins, schedule database backups, and test recovery. Do not use the in-memory adapter for production records.

## Endpoints

Success responses use `{ "data": ... }`. Errors use `{ "error": { "code": "...", "message": "...", "details": { ... } } }`. Validation errors return HTTP 400, missing assets 404, missing sessions 401, and users without permission 403.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Health and adapter status |
| GET | `/api/assets` | Public | List; optional `q`, `category`, `village`, and `status` filters |
| GET | `/api/assets/:id` | Public | Read one asset |
| POST | `/api/assets` | `assets:manage` | Create an asset |
| PATCH | `/api/assets/:id` | `assets:manage` | Update supplied asset fields |
| DELETE | `/api/assets/:id` | `assets:manage` | Delete an asset |
| GET | `/api/stats` | Public | Counts by category and status |
| POST | `/api/auth/login` | Public, rate limited | Start a manager session |
| POST | `/api/auth/logout` | Public | End the current session |
| GET | `/api/auth/me` | Authenticated | Read current account and permissions |

Asset fields: `name` (3–120 chars), `category` (`road`, `water`, `building`, `other`), `description` (10–1000 chars), `village` (slug), `villageName`, `address`, `latitude` (-90 to 90), `longitude` (-180 to 180), `status` (`good`, `needs-attention`, `under-repair`), and optional `photo` (http(s) URL or null). IDs are generated by the repository in the format `VA-1449` and are immutable.

## Sample requests

```sh
curl http://localhost:4000/api/health
curl 'http://localhost:4000/api/assets?category=water&village=kalyanpur'
curl http://localhost:4000/api/assets/VA-1260
curl http://localhost:4000/api/stats
```

Sign in and retain the cookie in a local cookie jar before making management calls:

```sh
curl -i -c cookies.txt -H 'Content-Type: application/json' \
  -d '{"username":"asset-manager","password":"your-local-password"}' \
  http://localhost:4000/api/auth/login

curl -b cookies.txt -H 'Content-Type: application/json' -X POST \
  -d '{"name":"North community hand pump","category":"water","description":"A maintained hand pump serving the northern hamlet.","village":"sundarpur","villageName":"Sundarpur","address":"North lane, near the grain store","latitude":26.85,"longitude":80.95,"status":"good","photo":null}' \
  http://localhost:4000/api/assets
```

The React frontend calls this API through its centralized service layer and uses credentialed requests for the HttpOnly cookies. When `STORAGE_ADAPTER=supabase` is enabled and the migration is applied, asset rows persist in Supabase; the in-memory adapter remains available for isolated tests and local fallback.
