import { Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { z } from "zod";
import { AuthRequest } from "../middleware/authMiddleware";
import { CreateProjectUseCase } from "../../application/use-cases/projects/CreateProjectUseCase";
import { ListProjectsUseCase } from "../../application/use-cases/projects/ListProjectsUseCase";
import { GetProjectUseCase } from "../../application/use-cases/projects/GetProjectUseCase";
import { UpdateProjectUseCase } from "../../application/use-cases/projects/UpdateProjectUseCase";
import { DeleteProjectUseCase } from "../../application/use-cases/projects/DeleteProjectUseCase";
import { AddProjectMemberUseCase } from "../../application/use-cases/projects/AddProjectMemberUseCase";
import { RemoveProjectMemberUseCase } from "../../application/use-cases/projects/RemoveProjectMemberUseCase";

const createProjectSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const updateProjectSchema = z.object({
  clientId: z.string().uuid().optional(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
});

const addMemberSchema = z.object({
  userId: z.string().uuid(),
  roleInProject: z.string().optional(),
});

@injectable()
export class ProjectController {
  async list(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(ListProjectsUseCase);
      res.json(await useCase.execute());
    } catch (err) { next(err); }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(GetProjectUseCase);
      res.json(await useCase.execute(req.params.id));
    } catch (err) { next(err); }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = createProjectSchema.parse(req.body);
      const useCase = container.resolve(CreateProjectUseCase);
      res.status(201).json(await useCase.execute(dto));
    } catch (err) { next(err); }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = updateProjectSchema.parse(req.body);
      const useCase = container.resolve(UpdateProjectUseCase);
      res.json(await useCase.execute(req.params.id, dto));
    } catch (err) { next(err); }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(DeleteProjectUseCase);
      await useCase.execute(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  async addMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = addMemberSchema.parse(req.body);
      const useCase = container.resolve(AddProjectMemberUseCase);
      res.status(201).json(await useCase.execute(req.params.id, dto));
    } catch (err) { next(err); }
  }

  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(RemoveProjectMemberUseCase);
      await useCase.execute(req.params.id, req.params.userId);
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
