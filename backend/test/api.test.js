import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { hashPassword } from "../src/services/authService.js";

const password = "correct horse battery staple 42";

async function startServer() {
  const managerPasswordHash = await hashPassword(password);
  const config = loadConfig({
    NODE_ENV: "test", PORT: "0", FRONTEND_ORIGINS: "http://localhost:5173",
    SESSION_SECRET: "test-session-secret-that-is-long-enough-123456", SESSION_TTL_HOURS: "1",
    MANAGER_USERNAME: "manager@test.local", MANAGER_PASSWORD_HASH: managerPasswordHash,
  });
  const server = createServer(createApp({ config }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return { server, baseUrl };
}

async function jsonRequest(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
  });
  const body = response.status === 204 ? null : await response.json();
  return { response, body };
}

test("health, public asset reads, filters, and stats are available without login", async (t) => {
  const { server, baseUrl } = await startServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const health = await jsonRequest(baseUrl, "/api/health");
  assert.equal(health.response.status, 200);
  assert.equal(health.body.data.storage, "in-memory");

  const assets = await jsonRequest(baseUrl, "/api/assets");
  assert.equal(assets.response.status, 200);
  assert.equal(assets.body.data.length, 10);
  assert.equal(assets.body.data[0].id, "VA-1042");

  const detail = await jsonRequest(baseUrl, "/api/assets/VA-1260");
  assert.equal(detail.body.data.name, "Health sub-centre");
  const filtered = await jsonRequest(baseUrl, "/api/assets?category=water&village=kalyanpur&status=needs-attention");
  assert.deepEqual(filtered.body.data.map((asset) => asset.id), ["VA-1215"]);
  const stats = await jsonRequest(baseUrl, "/api/stats");
  assert.equal(stats.body.data.total, 10);
  assert.equal(stats.body.data.byCategory.water, 3);
});

test("invalid IDs and incoming asset data return consistent validation errors", async (t) => {
  const { server, baseUrl } = await startServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const invalidId = await jsonRequest(baseUrl, "/api/assets/not-an-id");
  assert.equal(invalidId.response.status, 400);
  assert.equal(invalidId.body.error.code, "INVALID_ASSET_ID");

  const invalidFilter = await jsonRequest(baseUrl, "/api/assets?category=spaceship");
  assert.equal(invalidFilter.response.status, 400);
  assert.equal(invalidFilter.body.error.code, "INVALID_FILTER");

  const login = await jsonRequest(baseUrl, "/api/auth/login", { method: "POST", body: JSON.stringify({ username: "manager@test.local", password }) });
  const cookie = login.response.headers.getSetCookie().find((item) => item.startsWith("vam.sid=")).split(";")[0];
  const invalid = await jsonRequest(baseUrl, "/api/assets", { method: "POST", headers: { Cookie: cookie }, body: JSON.stringify({ name: "X", category: "vehicle", description: "short", latitude: 95, longitude: 200 }) });
  assert.equal(invalid.response.status, 400);
  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");
  assert.ok(invalid.body.error.details.latitude);
  assert.ok(invalid.body.error.details.category);
});

test("writes are rejected without a session and allowed only after a successful manager login", async (t) => {
  const { server, baseUrl } = await startServer();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const asset = { name: "North community hand pump", category: "water", description: "A maintained hand pump serving the northern hamlet.", village: "sundarpur", villageName: "Sundarpur", address: "North lane, near the grain store", latitude: 26.85, longitude: 80.95, status: "good", photo: null };

  const denied = await jsonRequest(baseUrl, "/api/assets", { method: "POST", body: JSON.stringify(asset) });
  assert.equal(denied.response.status, 401);
  assert.equal(denied.body.error.code, "UNAUTHENTICATED");
  const deniedPatch = await jsonRequest(baseUrl, "/api/assets/VA-1042", { method: "PATCH", body: JSON.stringify({ status: "good" }) });
  assert.equal(deniedPatch.response.status, 401);
  const deniedDelete = await jsonRequest(baseUrl, "/api/assets/VA-1042", { method: "DELETE" });
  assert.equal(deniedDelete.response.status, 401);

  const failedLogin = await jsonRequest(baseUrl, "/api/auth/login", { method: "POST", body: JSON.stringify({ username: "manager@test.local", password: "wrong password" }) });
  assert.equal(failedLogin.response.status, 401);
  const login = await jsonRequest(baseUrl, "/api/auth/login", { method: "POST", body: JSON.stringify({ username: "manager@test.local", password }) });
  assert.equal(login.response.status, 200);
  assert.ok(login.response.headers.get("set-cookie").includes("HttpOnly"));
  assert.ok(login.response.headers.get("set-cookie").includes("SameSite=Strict"));
  const cookie = login.response.headers.getSetCookie().find((item) => item.startsWith("vam.sid=")).split(";")[0];
  const me = await jsonRequest(baseUrl, "/api/auth/me", { headers: { Cookie: cookie } });
  assert.deepEqual(me.body.data.permissions, ["assets:manage"]);

  const created = await jsonRequest(baseUrl, "/api/assets", { method: "POST", headers: { Cookie: cookie }, body: JSON.stringify(asset) });
  assert.equal(created.response.status, 201);
  const id = created.body.data.id;
  assert.match(id, /^VA-\d+$/);
  const statsAfterCreate = await jsonRequest(baseUrl, "/api/stats");
  assert.equal(statsAfterCreate.body.data.total, 11);
  const updated = await jsonRequest(baseUrl, `/api/assets/${id}`, { method: "PATCH", headers: { Cookie: cookie }, body: JSON.stringify({ status: "needs-attention", description: "Pump inspection is due following a recent report." }) });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.body.data.status, "needs-attention");
  const deleted = await jsonRequest(baseUrl, `/api/assets/${id}`, { method: "DELETE", headers: { Cookie: cookie } });
  assert.equal(deleted.response.status, 200);
  assert.equal(deleted.body.data.deleted, true);
  const statsAfterDelete = await jsonRequest(baseUrl, "/api/stats");
  assert.equal(statsAfterDelete.body.data.total, 10);
  const missing = await jsonRequest(baseUrl, `/api/assets/${id}`);
  assert.equal(missing.response.status, 404);
  const logout = await jsonRequest(baseUrl, "/api/auth/logout", { method: "POST", headers: { Cookie: cookie } });
  assert.equal(logout.response.status, 200);
  const afterLogout = await jsonRequest(baseUrl, "/api/assets", { method: "POST", headers: { Cookie: cookie }, body: JSON.stringify(asset) });
  assert.equal(afterLogout.response.status, 401);
});
