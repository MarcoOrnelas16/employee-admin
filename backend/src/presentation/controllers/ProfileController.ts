import { Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { z } from "zod";
import { AuthRequest } from "../middleware/authMiddleware";
import { GetUserUseCase } from "../../application/use-cases/users/GetUserUseCase";
import { Profile } from "../../domain/entities/Profile";
import { Skill, SkillLevel } from "../../domain/value-objects/Skill";
import { v4 as uuid } from "uuid";
import { AppError } from "../middleware/errorHandler";

const updateProfileSchema = z.object({
  description: z.string().nullable().optional(),
  position: z.string().nullable().optional(),
  fieldId: z.string().uuid().nullable().optional(),
  locationId: z.string().uuid().nullable().optional(),
  regionId: z.string().uuid().nullable().optional(),
  seniorityId: z.string().uuid().nullable().optional(),
  skills: z.array(z.object({
    name: z.string().min(1),
    level: z.nativeEnum(SkillLevel),
  })).optional(),
});

@injectable()
export class ProfileController {
  async get(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const useCase = container.resolve(GetUserUseCase);
      const user = await useCase.execute(req.params.id);
      res.json(user.profile || null);
    } catch (err) { next(err); }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = updateProfileSchema.parse(req.body);
      const useCase = container.resolve(GetUserUseCase);
      const user = await useCase.execute(req.params.id);

      if (!user.profile) {
        throw new AppError(404, "Profile not found for this user");
      }

      if (dto.description !== undefined) user.profile.description = dto.description;
      if (dto.position !== undefined) user.profile.position = dto.position;
      if (dto.skills !== undefined) {
        user.profile = new Profile(
          user.profile.id, user.profile.userId,
          user.profile.description, user.profile.position,
          user.profile.field, user.profile.location,
          user.profile.region, user.profile.seniority,
          dto.skills.map((s) => new Skill(s.name, s.level)),
          user.profile.createdAt, new Date()
        );
      }
      user.profile.updatedAt = new Date();

      res.json(user.profile);
    } catch (err) { next(err); }
  }
}
