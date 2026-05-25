import { Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { z } from "zod";
import { AuthRequest } from "../middleware/authMiddleware";
import { CreateUserUseCase } from "../../application/use-cases/users/CreateUserUseCase";
import { ListUsersUseCase } from "../../application/use-cases/users/ListUsersUseCase";
import { GetUserUseCase } from "../../application/use-cases/users/GetUserUseCase";
import { UpdateUserUseCase } from "../../application/use-cases/users/UpdateUserUseCase";
import { DeactivateUserUseCase } from "../../application/use-cases/users/DeactivateUserUseCase";

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  roleId: z.string().uuid(),
});

const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  avatarUrl: z.string().nullable().optional(),
});

@injectable()
export class UserController {
  async list(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(ListUsersUseCase);
      const users = await useCase.execute();
      res.json(users);
    } catch (err) { next(err); }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(GetUserUseCase);
      const user = await useCase.execute(req.params.id);
      res.json(user);
    } catch (err) { next(err); }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = createUserSchema.parse(req.body);
      const useCase = container.resolve(CreateUserUseCase);
      const user = await useCase.execute(dto);
      res.status(201).json(user);
    } catch (err) { next(err); }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = updateUserSchema.parse(req.body);
      const useCase = container.resolve(UpdateUserUseCase);
      const user = await useCase.execute(req.params.id, dto);
      res.json(user);
    } catch (err) { next(err); }
  }

  async deactivate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(DeactivateUserUseCase);
      const user = await useCase.execute(req.params.id);
      res.json(user);
    } catch (err) { next(err); }
  }
}
