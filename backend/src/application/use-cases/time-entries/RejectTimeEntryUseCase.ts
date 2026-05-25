import { injectable, inject } from "tsyringe";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class RejectTimeEntryUseCase {
  constructor(@inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository) {}

  async execute(entryId: string) {
    const entry = await this.timeEntryRepo.findById(entryId);
    if (!entry) throw new AppError(404, "Time entry not found");
    entry.reject();
    return this.timeEntryRepo.update(entry);
  }
}
