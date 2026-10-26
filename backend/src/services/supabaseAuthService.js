import { verifyCredentials, createContextClient } from "@supabase/server/core";
import { parseCookies } from "./authService.js";
import { getSupabaseEnvironment } from "./supabaseEnvironment.js";
import { HttpError } from "../utils/httpError.js";

const ACCESS_COOKIE = "vam.access";
const REFRESH_COOKIE = "vam.refresh";
const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

function makeCookie(name, value, maxAge, secure) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

function clearCookies(res, secure) {
  res.setHeader("Set-Cookie", [
    makeCookie(ACCESS_COOKIE, "", 0, secure),
    makeCookie(REFRESH_COOKIE, "", 0, secure),
  ]);
}

function authError(status) {
  if (status === 429) return new HttpError(429, "AUTH_RATE_LIMITED", "Too many sign-in attempts. Try again later.");
  if (status >= 500) return new HttpError(503, "AUTH_UNAVAILABLE", "Sign-in service is temporarily unavailable.");
  return new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
}

export class SupabaseAuthService {
  constructor(config, { fetchImpl = fetch, clientFactory = createContextClient, verify = verifyCredentials } = {}) {
    this.config = config;
    this.environment = getSupabaseEnvironment(config);
    this.fetchImpl = fetchImpl;
    this.clientFactory = clientFactory;
    this.verify = verify;
  }

  async #tokenGrant(grantType, body) {
    let response;
    try {
      response = await this.fetchImpl(`${this.config.supabaseUrl}/auth/v1/token?grant_type=${grantType}`, {
        method: "POST",
        headers: { apikey: this.config.supabasePublishableKey, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      throw new HttpError(503, "AUTH_UNAVAILABLE", "Sign-in service is temporarily unavailable.");
    }
    if (!response.ok) throw authError(response.status);
    try { return await response.json(); } catch { throw new HttpError(503, "AUTH_UNAVAILABLE", "Sign-in service returned an invalid response."); }
  }

  async #verifyToken(token) {
    return this.verify({ token, apikey: null }, { auth: "user", env: this.environment });
  }

  #client(token) {
    return this.clientFactory({ auth: { token }, env: this.environment });
  }

  async #profile(token, id) {
    const { data, error } = await this.#client(token).from("profiles").select("id,email,permissions").eq("id", id).maybeSingle();
    if (error) throw new HttpError(503, "PROFILE_UNAVAILABLE", "Could not load manager permissions.");
    return data;
  }

  async #manager(token, auth) {
    const id = auth.userClaims?.id || auth.jwtClaims?.sub;
    if (!id) throw new HttpError(401, "UNAUTHENTICATED", "Sign in is required to manage assets.");
    const profile = await this.#profile(token, id);
    return {
      id,
      username: profile?.email || auth.userClaims?.email || "",
      email: profile?.email || auth.userClaims?.email || "",
      permissions: Array.isArray(profile?.permissions) ? profile.permissions : [],
    };
  }

  async login(email, password) {
    const session = await this.#tokenGrant("password", { email, password });
    if (typeof session.access_token !== "string" || typeof session.refresh_token !== "string") {
      throw new HttpError(503, "AUTH_UNAVAILABLE", "Sign-in service returned an incomplete session.");
    }
    const { data: auth, error } = await this.#verifyToken(session.access_token);
    if (error) throw authError(error.status || 401);
    const user = await this.#manager(session.access_token, auth);
    if (!user.permissions.includes("assets:manage")) throw new HttpError(403, "FORBIDDEN", "This account does not have permission to manage assets.");
    return { session, user };
  }

  setCookies(res, session) {
    const accessAge = Math.max(1, Number(session.expires_in) || 3600);
    res.setHeader("Set-Cookie", [
      makeCookie(ACCESS_COOKIE, session.access_token, accessAge, this.config.secureCookies),
      makeCookie(REFRESH_COOKIE, session.refresh_token, REFRESH_COOKIE_MAX_AGE, this.config.secureCookies),
    ]);
  }

  async #getAuth(token) {
    if (!token) return { auth: null, error: { status: 401 } };
    return this.#verifyToken(token);
  }

  requireAuth() {
    return async (req, res, next) => {
      const cookies = parseCookies(req.headers.cookie);
      let accessToken = cookies[ACCESS_COOKIE];
      let refreshToken = cookies[REFRESH_COOKIE];
      try {
        let { data: auth, error } = await this.#getAuth(accessToken);
        if (error?.status === 401 && refreshToken) {
          try {
            const refreshed = await this.#tokenGrant("refresh_token", { refresh_token: refreshToken });
            accessToken = refreshed.access_token;
            refreshToken = refreshed.refresh_token;
            this.setCookies(res, refreshed);
            ({ data: auth, error } = await this.#getAuth(accessToken));
          } catch {
            clearCookies(res, this.config.secureCookies);
            return next(new HttpError(401, "UNAUTHENTICATED", "Your session expired. Sign in again to manage assets."));
          }
        }
        if (error) {
          if (error.status >= 500) return next(new HttpError(503, "AUTH_UNAVAILABLE", "Could not verify the current session."));
          clearCookies(res, this.config.secureCookies);
          return next(new HttpError(401, "UNAUTHENTICATED", "Sign in is required to manage assets."));
        }
        req.supabase = this.#client(accessToken);
        req.user = await this.#manager(accessToken, auth);
        next();
      } catch (error) { next(error); }
    };
  }

  async logout(req, res) {
    const cookies = parseCookies(req.headers.cookie);
    const accessToken = cookies[ACCESS_COOKIE];
    clearCookies(res, this.config.secureCookies);
    if (!accessToken) return;
    try {
      await this.fetchImpl(`${this.config.supabaseUrl}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: this.config.supabasePublishableKey, Authorization: `Bearer ${accessToken}` },
      });
    } catch { /* Browser cookies are cleared even if remote revocation is temporarily unavailable. */ }
  }
}
