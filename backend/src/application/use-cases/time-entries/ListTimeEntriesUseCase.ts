import { injectable, inject } from "tsyringe";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";

@injectable()
export class ListTimeEntriesUseCase {
  constructor(@inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository) {}

  async execute(filters: { userId?: string; projectId?: string; from?: string; to?: string; status?: string }) {
    if (filters.userId && filters.from && filters.to) {
      return this.timeEntryRepo.findByUserAndDateRange(filters.userId, new Date(filters.from), new Date(filters.to));
    }
    if (filters.projectId) {
      return this.timeEntryRepo.findByProjectId(filters.projectId);
    }
    if (filters.status === "pending") {
      return this.timeEntryRepo.findPendingByManager();
    }
    return [];
  }
}
