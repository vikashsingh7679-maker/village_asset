import { HttpError } from "../utils/httpError.js";

export function notFound(_req, _res, next) {
  next(new HttpError(404, "NOT_FOUND", "The requested endpoint was not found."));
}

export function errorHandler(error, _req, res, _next) {
  void _next;
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) console.error("API error:", error.message);
  const message = status === 500 ? "An unexpected server error occurred." : error.message;
  const body = { error: { code: error.code || (status === 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR"), message } };
  if (error.details && status < 500) body.error.details = error.details;
  res.status(status).json(body);
}
