import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { createRequireAuth } from "../middleware/requireAuth.js";

export function createAuthRoutes({ config, sessions, supabaseAuth }) {
  const router = Router();
  const controller = createAuthController({ config, sessions, supabaseAuth });
  router.post("/login", controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", supabaseAuth ? supabaseAuth.requireAuth() : createRequireAuth(sessions), controller.me);
  return router;
}
