import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware";
import { AppError } from "./errorHandler";

export function authorize(...allowedRoles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.userRole) {
      throw new AppError(401, "Not authenticated");
    }
    if (!allowedRoles.includes(req.userRole)) {
      throw new AppError(403, "Insufficient permissions");
    }
    next();
  };
}
