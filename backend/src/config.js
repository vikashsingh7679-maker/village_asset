import process from "node:process";

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || "development";
  const storageAdapter = env.STORAGE_ADAPTER || "in-memory";
  if (!["in-memory", "supabase"].includes(storageAdapter)) throw new Error("STORAGE_ADAPTER must be in-memory or supabase.");
  const origins = (env.FRONTEND_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",").map((origin) => origin.trim()).filter(Boolean);
  for (const origin of origins) {
    let parsed;
    try { parsed = new URL(origin); } catch { throw new Error("FRONTEND_ORIGINS must contain exact valid origins."); }
    if (parsed.origin !== origin || origin === "*") throw new Error("FRONTEND_ORIGINS must contain exact origins without paths or wildcards.");
    if (nodeEnv === "production" && parsed.protocol !== "https:") throw new Error("FRONTEND_ORIGINS must use HTTPS in production.");
  }
  const sessionSecret = env.SESSION_SECRET || "development-only-change-this-session-secret-32-characters";
  if (nodeEnv === "production" && storageAdapter === "in-memory" && (sessionSecret.length < 32 || sessionSecret.startsWith("development-only") || sessionSecret.startsWith("replace-with"))) {
    throw new Error("SESSION_SECRET must be a unique random value of at least 32 characters in production");
  }
  if (nodeEnv === "production" && storageAdapter === "in-memory" && (!env.MANAGER_USERNAME || !/^scrypt\$16384\$8\$1\$[A-Za-z0-9_-]{20,}\$[A-Za-z0-9_-]{40,}$/.test(env.MANAGER_PASSWORD_HASH || ""))) {
    throw new Error("Set MANAGER_USERNAME and a valid scrypt MANAGER_PASSWORD_HASH before production startup.");
  }
  const ttlHours = Number(env.SESSION_TTL_HOURS || 8);
  if (!Number.isFinite(ttlHours) || ttlHours < 1 || ttlHours > 24) throw new Error("SESSION_TTL_HOURS must be between 1 and 24");
  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("PORT must be an integer between 0 and 65535 (0 is reserved for tests).");
  if (storageAdapter === "supabase") {
    if (!/^https:\/\//.test(env.SUPABASE_URL || "")) throw new Error("Set SUPABASE_URL to the HTTPS URL of your Supabase project.");
    if (!/^sb_publishable_/.test(env.SUPABASE_PUBLISHABLE_KEY || "")) throw new Error("Set SUPABASE_PUBLISHABLE_KEY to the current publishable key.");
    if (env.SUPABASE_JWKS_URL && !/^https:\/\//.test(env.SUPABASE_JWKS_URL)) throw new Error("SUPABASE_JWKS_URL must use HTTPS.");
  }
  return {
    nodeEnv,
    port,
    origins,
    sessionSecret,
    sessionTtlMs: ttlHours * 60 * 60 * 1000,
    managerUsername: env.MANAGER_USERNAME || "",
    managerPasswordHash: env.MANAGER_PASSWORD_HASH || "",
    storageAdapter,
    supabaseUrl: env.SUPABASE_URL || "",
    supabasePublishableKey: env.SUPABASE_PUBLISHABLE_KEY || "",
    supabaseJwksUrl: env.SUPABASE_JWKS_URL || "",
    secureCookies: nodeEnv === "production",
  };
}
