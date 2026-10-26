import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { createRequireAuth } from "../middleware/requireAuth.js";

export function createAuthRoutes({ config, sessions }) {
  const router = Router();
  const controller = createAuthController({ config, sessions });
  router.post("/login", controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", createRequireAuth(sessions), controller.me);
  return router;
}
