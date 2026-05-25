import { Request, Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { LoginUseCase } from "../../application/use-cases/auth/LoginUseCase";
import { RefreshTokenUseCase } from "../../application/use-cases/auth/RefreshTokenUseCase";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

@injectable()
export class AuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = loginSchema.parse(req.body);
      const useCase = container.resolve(LoginUseCase);
      const tokens = await useCase.execute(dto.email, dto.password);
      res.json(tokens);
    } catch (err) {
      next(err);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = refreshSchema.parse(req.body);
      const useCase = container.resolve(RefreshTokenUseCase);
      const tokens = await useCase.execute(dto.refreshToken);
      res.json(tokens);
    } catch (err) {
      next(err);
    }
  }

  async logout(_req: Request, res: Response): Promise<void> {
    res.json({ message: "Logged out" });
  }
}
