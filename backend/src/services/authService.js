import { Buffer } from "node:buffer";
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const HASH_PATTERN = /^scrypt\$16384\$8\$1\$([A-Za-z0-9_-]{20,})\$([A-Za-z0-9_-]{40,})$/;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${Buffer.from(derived).toString("base64url")}`;
}

export async function verifyPassword(password, encoded) {
  const match = HASH_PATTERN.exec(encoded || "");
  if (!match) return false;
  try {
    const salt = Buffer.from(match[1], "base64url");
    const expected = Buffer.from(match[2], "base64url");
    if (salt.length !== 16 || expected.length !== 32) return false;
    const actual = Buffer.from(await scrypt(password, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }));
    return timingSafeEqual(actual, expected);
  } catch { return false; }
}

export class SessionService {
  #sessions = new Map();
  constructor(secret, ttlMs) { this.secret = secret; this.ttlMs = ttlMs; }
  #key(id) { return createHmac("sha256", this.secret).update(id).digest("hex"); }
  create(user) {
    if (this.#sessions.size > 0) {
      const now = Date.now();
      for (const [key, session] of this.#sessions) if (session.expiresAt <= now) this.#sessions.delete(key);
    }
    const id = randomBytes(32).toString("base64url");
    const expiresAt = Date.now() + this.ttlMs;
    this.#sessions.set(this.#key(id), { user, expiresAt });
    return { id, expiresAt };
  }
  get(id) {
    if (!id || id.length > 128) return null;
    const key = this.#key(id), session = this.#sessions.get(key);
    if (!session) return null;
    if (session.expiresAt <= Date.now()) { this.#sessions.delete(key); return null; }
    return session.user;
  }
  delete(id) { if (id) this.#sessions.delete(this.#key(id)); }
}

export function parseCookies(header = "") {
  const output = {};
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const name = part.slice(0, index).trim();
    try { output[name] = decodeURIComponent(part.slice(index + 1).trim()); } catch { /* ignore malformed cookie */ }
  }
  return output;
}
