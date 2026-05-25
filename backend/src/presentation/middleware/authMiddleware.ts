import { Request, Response, NextFunction } from "express";
import { container } from "tsyringe";
import { JwtService } from "../../infrastructure/auth/JwtService";
import { AppError } from "./errorHandler";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError(401, "Missing or invalid authorization header");
  }

  try {
    const jwtService = container.resolve(JwtService);
    const payload = jwtService.verifyAccessToken(authHeader.slice(7));
    req.userId = payload.userId;
    req.userRole = payload.role;
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}
