import { HttpError } from "../utils/httpError.js";

export function createOriginGuard(allowedOrigins) {
  const allowed = new Set(allowedOrigins);
  return (req, _res, next) => {
    if (!["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) return next();
    const origin = req.get("origin");
    if (origin && !allowed.has(origin)) return next(new HttpError(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed."));
    next();
  };
}
