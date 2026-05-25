import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { TimeEntry } from "../../../domain/entities/TimeEntry";
import { TimeEntryItem } from "../../../domain/entities/TimeEntryItem";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class CreateTimeEntryUseCase {
  constructor(
    @inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository,
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IUserRepository") private userRepo: IUserRepository
  ) {}

  async execute(dto: { userId: string; projectId: string; date: string; items: { hours: number; taskDescription: string; notes?: string; isHappy?: boolean }[] }) {
    const user = await this.userRepo.findById(dto.userId);
    if (!user) throw new AppError(404, "User not found");
    const project = await this.projectRepo.findById(dto.projectId);
    if (!project) throw new AppError(404, "Project not found");

    const entry = new TimeEntry(
      uuid(), user, project, new Date(dto.date),
      "pending", null, null, new Date(), new Date(),
      dto.items.map((i) => new TimeEntryItem(
        uuid(), "", i.hours, i.taskDescription, i.notes || null,
        i.isHappy ?? null, new Date(), new Date()
      ))
    );

    return this.timeEntryRepo.save(entry);
  }
}
