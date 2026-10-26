import { parseCookies } from "../services/authService.js";
import { HttpError } from "../utils/httpError.js";

export function createRequireAuth(sessions) {
  return function requireAuth(req, res, next) {
    const sid = parseCookies(req.headers.cookie)["vam.sid"];
    const user = sessions.get(sid);
    if (!user) return next(new HttpError(401, "UNAUTHENTICATED", "Sign in is required to manage assets."));
    req.user = user;
    req.sessionId = sid;
    next();
  };
}

export function requirePermission(permission) {
  return (req, _res, next) => {
    if (!req.user?.permissions?.includes(permission)) return next(new HttpError(403, "FORBIDDEN", "Your account does not have permission to manage assets."));
    next();
  };
}
