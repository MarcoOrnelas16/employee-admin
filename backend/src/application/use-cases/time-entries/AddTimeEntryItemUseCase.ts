import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";
import { TimeEntryItem } from "../../../domain/entities/TimeEntryItem";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class AddTimeEntryItemUseCase {
  constructor(@inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository) {}

  async execute(entryId: string, dto: { hours: number; taskDescription: string; notes?: string; isHappy?: boolean }) {
    const entry = await this.timeEntryRepo.findById(entryId);
    if (!entry) throw new AppError(404, "Time entry not found");

    const item = new TimeEntryItem(
      uuid(), entryId, dto.hours, dto.taskDescription,
      dto.notes || null, dto.isHappy ?? null,
      new Date(), new Date()
    );
    entry.items.push(item);
    entry.updatedAt = new Date();

    await this.timeEntryRepo.update(entry);
    return item;
  }
}
