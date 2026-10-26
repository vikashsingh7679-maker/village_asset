import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { InMemoryAssetRepository } from "../src/repositories/inMemoryAssetRepository.js";
import { HttpError } from "../src/utils/httpError.js";

const config = loadConfig({
  NODE_ENV: "test", STORAGE_ADAPTER: "supabase", PORT: "0",
  FRONTEND_ORIGINS: "http://localhost:5173", SUPABASE_URL: "https://unit.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
});

function createTestAuth() {
  return {
    async login(email, password) {
      if (email !== "manager@example.com" || password !== "valid-password") throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
      return { session: { access_token: "test-access", refresh_token: "test-refresh", expires_in: 3600 }, user: { id: "user-1", username: email, email, permissions: ["assets:manage"] } };
    },
    setCookies(res) { res.setHeader("Set-Cookie", ["vam.access=test-access; HttpOnly; SameSite=Strict", "vam.refresh=test-refresh; HttpOnly; SameSite=Strict"]); },
    async logout(_req, res) { res.setHeader("Set-Cookie", ["vam.access=; Max-Age=0", "vam.refresh=; Max-Age=0"]); },
    requireAuth() {
      return (req, _res, next) => {
        if (!req.headers.cookie?.includes("vam.access=test-access")) return next(new HttpError(401, "UNAUTHENTICATED", "Sign in is required to manage assets."));
        req.user = { id: "user-1", username: "manager@example.com", email: "manager@example.com", permissions: ["assets:manage"] };
        req.supabase = { scopedTo: "user-1" };
        next();
      };
    },
  };
}

async function startServer() {
  const server = createServer(createApp({ config, repository: new InMemoryAssetRepository(), supabaseAuth: createTestAuth() }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

async function request(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
  });
  return { response, body: await response.json() };
}

test("Supabase-mode API keeps reads public and requires manager auth for asset changes", async (t) => {
  const { server, baseUrl } = await startServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const publicRead = await request(baseUrl, "/api/assets");
  assert.equal(publicRead.response.status, 200);
  assert.equal(publicRead.body.data.length, 10);

  const asset = { name: "North community hand pump", category: "water", description: "A maintained hand pump serving the northern hamlet.", village: "sundarpur", villageName: "Sundarpur", address: "North lane", latitude: 26.85, longitude: 80.95, status: "good", photo: null };
  const denied = await request(baseUrl, "/api/assets", { method: "POST", body: JSON.stringify(asset) });
  assert.equal(denied.response.status, 401);

  const login = await request(baseUrl, "/api/auth/login", { method: "POST", body: JSON.stringify({ username: "manager@example.com", password: "valid-password" }) });
  assert.equal(login.response.status, 200);
  const cookie = "vam.access=test-access; vam.refresh=test-refresh";
  const created = await request(baseUrl, "/api/assets", { method: "POST", headers: { Cookie: cookie }, body: JSON.stringify(asset) });
  assert.equal(created.response.status, 201);
  const id = created.body.data.id;
  const updated = await request(baseUrl, `/api/assets/${id}`, { method: "PATCH", headers: { Cookie: cookie }, body: JSON.stringify({ status: "needs-attention" }) });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.body.data.status, "needs-attention");
  const deleted = await request(baseUrl, `/api/assets/${id}`, { method: "DELETE", headers: { Cookie: cookie } });
  assert.equal(deleted.response.status, 200);
});
