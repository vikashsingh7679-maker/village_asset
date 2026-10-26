import test from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../src/config.js";
import { SupabaseAuthService } from "../src/services/supabaseAuthService.js";

const config = loadConfig({
  NODE_ENV: "test", STORAGE_ADAPTER: "supabase", FRONTEND_ORIGINS: "http://localhost:5173",
  SUPABASE_URL: "https://unit.supabase.co", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  SUPABASE_JWKS_URL: "https://unit.supabase.co/auth/v1/.well-known/jwks.json",
});

function fakeService(permissions = ["assets:manage"]) {
  let request;
  const clientFactory = () => ({
    from(table) {
      assert.equal(table, "profiles");
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "user-1", email: "manager@example.com", permissions }, error: null }) }) }) };
    },
  });
  const service = new SupabaseAuthService(config, {
    fetchImpl: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({ access_token: "test-access-token", refresh_token: "test-refresh-token", expires_in: 3600 }), { status: 200 });
    },
    verify: async (credentials, options) => {
      assert.equal(credentials.token, "test-access-token");
      assert.equal(options.auth, "user");
      return { data: { userClaims: { id: "user-1", email: "manager@example.com" }, jwtClaims: { sub: "user-1" } }, error: null };
    },
    clientFactory,
  });
  return { service, getRequest: () => request };
}

test("Supabase login authenticates with Auth and returns permission profile", async () => {
  const { service, getRequest } = fakeService();
  const { session, user } = await service.login("manager@example.com", "a long password");
  assert.match(getRequest().url, /\/auth\/v1\/token\?grant_type=password$/);
  assert.deepEqual(JSON.parse(getRequest().options.body), { email: "manager@example.com", password: "a long password" });
  assert.equal(user.id, "user-1");
  assert.deepEqual(user.permissions, ["assets:manage"]);
  assert.equal(session.refresh_token, "test-refresh-token");
});

test("Supabase login denies accounts without asset-management permission", async () => {
  const { service } = fakeService([]);
  await assert.rejects(service.login("resident@example.com", "a long password"), { status: 403, code: "FORBIDDEN" });
});

test("Supabase login stores access and refresh tokens in HttpOnly cookies", async () => {
  const { service } = fakeService();
  const { session } = await service.login("manager@example.com", "a long password");
  let setCookie;
  service.setCookies({ setHeader: (_name, value) => { setCookie = value; } }, session);
  assert.equal(setCookie.length, 2);
  assert.ok(setCookie.every((cookie) => cookie.includes("HttpOnly") && cookie.includes("SameSite=Strict")));
  assert.ok(setCookie.some((cookie) => cookie.startsWith("vam.access=")));
  assert.ok(setCookie.some((cookie) => cookie.startsWith("vam.refresh=")));
});
