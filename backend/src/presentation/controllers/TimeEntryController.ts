import { Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { z } from "zod";
import { AuthRequest } from "../middleware/authMiddleware";
import { CreateTimeEntryUseCase } from "../../application/use-cases/time-entries/CreateTimeEntryUseCase";
import { ListTimeEntriesUseCase } from "../../application/use-cases/time-entries/ListTimeEntriesUseCase";
import { ApproveTimeEntryUseCase } from "../../application/use-cases/time-entries/ApproveTimeEntryUseCase";
import { RejectTimeEntryUseCase } from "../../application/use-cases/time-entries/RejectTimeEntryUseCase";
import { AddTimeEntryItemUseCase } from "../../application/use-cases/time-entries/AddTimeEntryItemUseCase";

const createTimeEntrySchema = z.object({
  userId: z.string().uuid(),
  projectId: z.string().uuid(),
  date: z.string(),
  items: z.array(z.object({
    hours: z.number().positive(),
    taskDescription: z.string().min(1),
    notes: z.string().optional(),
    isHappy: z.boolean().optional(),
  })).min(1),
});

const addItemSchema = z.object({
  hours: z.number().positive(),
  taskDescription: z.string().min(1),
  notes: z.string().optional(),
  isHappy: z.boolean().optional(),
});

@injectable()
export class TimeEntryController {
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(ListTimeEntriesUseCase);
      const filters = {
        userId: req.query.userId as string | undefined,
        projectId: req.query.projectId as string | undefined,
        from: req.query.from as string | undefined,
        to: req.query.to as string | undefined,
        status: req.query.status as string | undefined,
      };
      res.json(await useCase.execute(filters));
    } catch (err) { next(err); }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = createTimeEntrySchema.parse(req.body);
      const useCase = container.resolve(CreateTimeEntryUseCase);
      res.status(201).json(await useCase.execute(dto));
    } catch (err) { next(err); }
  }

  async approve(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(ApproveTimeEntryUseCase);
      res.json(await useCase.execute(req.params.id, req.userId!));
    } catch (err) { next(err); }
  }

  async reject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(RejectTimeEntryUseCase);
      res.json(await useCase.execute(req.params.id));
    } catch (err) { next(err); }
  }

  async addItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = addItemSchema.parse(req.body);
      const useCase = container.resolve(AddTimeEntryItemUseCase);
      res.status(201).json(await useCase.execute(req.params.id, dto));
    } catch (err) { next(err); }
  }
}
