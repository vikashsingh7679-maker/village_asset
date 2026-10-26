import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { loadConfig } from "./config.js";
import { InMemoryAssetRepository } from "./repositories/inMemoryAssetRepository.js";
import { SupabaseAssetRepository } from "./repositories/supabaseAssetRepository.js";
import { AssetService } from "./services/assetService.js";
import { SessionService } from "./services/authService.js";
import { SupabaseAuthService } from "./services/supabaseAuthService.js";
import { createAssetRoutes } from "./routes/assetRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createOriginGuard } from "./middleware/originGuard.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { HttpError } from "./utils/httpError.js";

export function createApp({ config = loadConfig(), repository, sessions, supabaseAuth: injectedSupabaseAuth } = {}) {
  repository ||= config.storageAdapter === "supabase" ? new SupabaseAssetRepository(config) : new InMemoryAssetRepository();
  sessions ||= new SessionService(config.sessionSecret, config.sessionTtlMs);
  const supabaseAuth = injectedSupabaseAuth || (config.storageAdapter === "supabase" ? new SupabaseAuthService(config) : null);
  const app = express();
  const service = new AssetService(repository);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, false);
      if (config.origins.includes(origin)) return callback(null, origin);
      return callback(new HttpError(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed."));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  }));
  app.use(createOriginGuard(config.origins));
  app.use(express.json({ limit: "100kb", strict: true }));

  app.get("/api/health", (_req, res) => res.json({ data: { status: "ok", environment: config.nodeEnv, storage: config.storageAdapter } }));
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false, message: { error: { code: "LOGIN_RATE_LIMITED", message: "Too many sign-in attempts. Try again later." } }, skip: (req) => req.method !== "POST" || req.path !== "/login" }));
  app.use("/api/auth", createAuthRoutes({ config, sessions, supabaseAuth }));
  app.use("/api/assets", createAssetRoutes({ service, sessions, supabaseAuth }));
  app.get("/api/stats", async (_req, res) => res.json({ data: await service.stats() }));
  app.use("/api", notFound);
  app.use((_req, _res, next) => next(new HttpError(404, "NOT_FOUND", "The requested endpoint was not found.")));
  app.use((error, req, _res, next) => {
    if (error instanceof SyntaxError && "body" in error) return next(new HttpError(400, "INVALID_JSON", "Request body must contain valid JSON."));
    next(error);
  });
  app.use(errorHandler);
  return app;
}

// Vercel's Express runtime discovers src/app.js as the application entry.
// Keep createApp() available for the local server and tests, and provide the
// default Express handler that Vercel expects at runtime.
const vercelApp = createApp();
export default vercelApp;
