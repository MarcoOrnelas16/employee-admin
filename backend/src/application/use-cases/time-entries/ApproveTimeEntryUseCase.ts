import { injectable, inject } from "tsyringe";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class ApproveTimeEntryUseCase {
  constructor(
    @inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository,
    @inject("IUserRepository") private userRepo: IUserRepository
  ) {}

  async execute(entryId: string, approverId: string) {
    const entry = await this.timeEntryRepo.findById(entryId);
    if (!entry) throw new AppError(404, "Time entry not found");
    const approver = await this.userRepo.findById(approverId);
    if (!approver) throw new AppError(404, "Approver not found");

    entry.approve(approver);
    return this.timeEntryRepo.update(entry);
  }
}
