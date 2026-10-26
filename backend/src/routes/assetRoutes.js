import { Router } from "express";
import { createAssetController } from "../controllers/assetController.js";
import { createRequireAuth, requirePermission } from "../middleware/requireAuth.js";

export function createAssetRoutes({ service, sessions, supabaseAuth }) {
  const router = Router();
  const controller = createAssetController(service);
  const auth = supabaseAuth ? supabaseAuth.requireAuth() : createRequireAuth(sessions);
  const canManage = requirePermission("assets:manage");
  router.get("/stats", controller.stats);
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", auth, canManage, controller.create);
  router.patch("/:id", auth, canManage, controller.update);
  router.delete("/:id", auth, canManage, controller.remove);
  return router;
}
