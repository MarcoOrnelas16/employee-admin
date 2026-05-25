import { Router } from "express";
import { container } from "tsyringe";
import { AuthController } from "./controllers/AuthController";
import { UserController } from "./controllers/UserController";
import { ProfileController } from "./controllers/ProfileController";
import { LookupController } from "./controllers/LookupController";
import { ProjectController } from "./controllers/ProjectController";
import { TimeEntryController } from "./controllers/TimeEntryController";
import { authenticate } from "./middleware/authMiddleware";
import { authorize } from "./middleware/rbacMiddleware";
import { AuthRequest } from "./middleware/authMiddleware";

export function createRouter(): Router {
  const router = Router();
  const authController = container.resolve(AuthController);
  const userController = container.resolve(UserController);
  const profileController = container.resolve(ProfileController);
  const lookupController = container.resolve(LookupController);
  const projectController = container.resolve(ProjectController);
  const timeEntryController = container.resolve(TimeEntryController);

  router.post("/auth/login", (req, res, next) => authController.login(req, res, next));
  router.post("/auth/refresh", (req, res, next) => authController.refresh(req, res, next));
  router.post("/auth/logout", authenticate, (req, res) => authController.logout(req, res));

  // Users
  router.get("/users", authenticate, authorize("Admin", "Manager"), (req, res, next) => userController.list(req as AuthRequest, res, next));
  router.get("/users/:id", authenticate, (req, res, next) => userController.getById(req as AuthRequest, res, next));
  router.post("/users", authenticate, authorize("Admin"), (req, res, next) => userController.create(req as AuthRequest, res, next));
  router.patch("/users/:id", authenticate, authorize("Admin"), (req, res, next) => userController.update(req as AuthRequest, res, next));
  router.delete("/users/:id", authenticate, authorize("Admin"), (req, res, next) => userController.deactivate(req as AuthRequest, res, next));

  // Profiles
  router.get("/users/:id/profile", authenticate, (req, res, next) => profileController.get(req as AuthRequest, res, next));
  router.patch("/users/:id/profile", authenticate, (req, res, next) => profileController.update(req as AuthRequest, res, next));

  // Lookups - Regions
  router.get("/regions", authenticate, (req, res, next) => lookupController.listRegions(req as AuthRequest, res, next));
  router.post("/regions", authenticate, authorize("Admin"), (req, res, next) => lookupController.createRegion(req as AuthRequest, res, next));
  router.patch("/regions/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.updateRegion(req as AuthRequest, res, next));
  router.delete("/regions/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.deleteRegion(req as AuthRequest, res, next));

  // Locations
  router.get("/locations", authenticate, (req, res, next) => lookupController.listLocations(req as AuthRequest, res, next));
  router.post("/locations", authenticate, authorize("Admin"), (req, res, next) => lookupController.createLocation(req as AuthRequest, res, next));
  router.patch("/locations/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.updateLocation(req as AuthRequest, res, next));
  router.delete("/locations/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.deleteLocation(req as AuthRequest, res, next));

  // Fields
  router.get("/fields", authenticate, (req, res, next) => lookupController.listFields(req as AuthRequest, res, next));
  router.post("/fields", authenticate, authorize("Admin"), (req, res, next) => lookupController.createField(req as AuthRequest, res, next));
  router.patch("/fields/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.updateField(req as AuthRequest, res, next));
  router.delete("/fields/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.deleteField(req as AuthRequest, res, next));

  // Seniorities
  router.get("/seniorities", authenticate, (req, res, next) => lookupController.listSeniorities(req as AuthRequest, res, next));
  router.post("/seniorities", authenticate, authorize("Admin"), (req, res, next) => lookupController.createSeniority(req as AuthRequest, res, next));
  router.patch("/seniorities/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.updateSeniority(req as AuthRequest, res, next));
  router.delete("/seniorities/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.deleteSeniority(req as AuthRequest, res, next));

  // Clients
  router.get("/clients", authenticate, (req, res, next) => lookupController.listClients(req as AuthRequest, res, next));
  router.post("/clients", authenticate, authorize("Admin"), (req, res, next) => lookupController.createClient(req as AuthRequest, res, next));
  router.patch("/clients/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.updateClient(req as AuthRequest, res, next));
  router.delete("/clients/:id", authenticate, authorize("Admin"), (req, res, next) => lookupController.deleteClient(req as AuthRequest, res, next));

  // Projects
  router.get("/projects", authenticate, (req, res, next) => projectController.list(req as AuthRequest, res, next));
  router.post("/projects", authenticate, authorize("Admin", "Manager"), (req, res, next) => projectController.create(req as AuthRequest, res, next));
  router.get("/projects/:id", authenticate, (req, res, next) => projectController.getById(req as AuthRequest, res, next));
  router.patch("/projects/:id", authenticate, authorize("Admin", "Manager"), (req, res, next) => projectController.update(req as AuthRequest, res, next));
  router.delete("/projects/:id", authenticate, authorize("Admin"), (req, res, next) => projectController.delete(req as AuthRequest, res, next));
  router.post("/projects/:id/members", authenticate, authorize("Admin", "Manager"), (req, res, next) => projectController.addMember(req as AuthRequest, res, next));
  router.delete("/projects/:id/members/:userId", authenticate, authorize("Admin", "Manager"), (req, res, next) => projectController.removeMember(req as AuthRequest, res, next));

  // Time Entries
  router.get("/time-entries", authenticate, (req, res, next) => timeEntryController.list(req as AuthRequest, res, next));
  router.post("/time-entries", authenticate, (req, res, next) => timeEntryController.create(req as AuthRequest, res, next));
  router.post("/time-entries/:id/approve", authenticate, authorize("Admin", "Manager"), (req, res, next) => timeEntryController.approve(req as AuthRequest, res, next));
  router.post("/time-entries/:id/reject", authenticate, authorize("Admin", "Manager"), (req, res, next) => timeEntryController.reject(req as AuthRequest, res, next));
  router.post("/time-entries/:id/items", authenticate, (req, res, next) => timeEntryController.addItem(req as AuthRequest, res, next));

  return router;
}
