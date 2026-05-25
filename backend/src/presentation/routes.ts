import { Router } from "express";
import { container } from "tsyringe";
import { AuthController } from "./controllers/AuthController";
import { authenticate } from "./middleware/authMiddleware";

export function createRouter(): Router {
  const router = Router();
  const authController = container.resolve(AuthController);

  router.post("/auth/login", (req, res, next) => authController.login(req, res, next));
  router.post("/auth/refresh", (req, res, next) => authController.refresh(req, res, next));
  router.post("/auth/logout", authenticate, (req, res) => authController.logout(req, res));

  return router;
}
