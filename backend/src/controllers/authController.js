import { createHash, timingSafeEqual } from "node:crypto";
import { parseCookies, verifyPassword } from "../services/authService.js";
import { HttpError } from "../utils/httpError.js";

function sameText(left, right) {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

export function createAuthController({ config, sessions, supabaseAuth }) {
  const cookieOptions = `Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(config.sessionTtlMs / 1000)}${config.secureCookies ? "; Secure" : ""}`;
  return {
    login: async (req, res) => {
      const username = req.body?.username;
      const password = req.body?.password;
      if (typeof username !== "string" || typeof password !== "string" || !username || !password || username.length > 160 || password.length > 256) {
        throw new HttpError(400, "VALIDATION_ERROR", "Provide an email address and password within the allowed length.");
      }
      if (supabaseAuth) {
        const { session, user } = await supabaseAuth.login(username.trim(), password);
        supabaseAuth.setCookies(res, session);
        const expiresAt = new Date(Date.now() + (Number(session.expires_in) || 3600) * 1000).toISOString();
        return res.json({ data: { user, expiresAt } });
      }
      if (!config.managerUsername || !config.managerPasswordHash) throw new HttpError(503, "AUTH_NOT_CONFIGURED", "Manager sign-in is not configured on this server.");
      const passwordMatches = await verifyPassword(password, config.managerPasswordHash);
      if (!sameText(username, config.managerUsername) || !passwordMatches) throw new HttpError(401, "INVALID_CREDENTIALS", "Username or password is incorrect.");
      const user = { username: config.managerUsername, permissions: ["assets:manage"] };
      const session = sessions.create(user);
      res.setHeader("Set-Cookie", `vam.sid=${encodeURIComponent(session.id)}; ${cookieOptions}`);
      res.json({ data: { user: { username: user.username, permissions: user.permissions }, expiresAt: new Date(session.expiresAt).toISOString() } });
    },
    logout: async (req, res) => {
      if (supabaseAuth) {
        await supabaseAuth.logout(req, res);
        return res.json({ data: { loggedOut: true } });
      }
      sessions.delete(parseCookies(req.headers.cookie)["vam.sid"]);
      res.setHeader("Set-Cookie", `vam.sid=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${config.secureCookies ? "; Secure" : ""}`);
      res.json({ data: { loggedOut: true } });
    },
    me: async (req, res) => res.json({ data: { id: req.user.id, username: req.user.username, email: req.user.email, permissions: req.user.permissions } }),
  };
}
