import { TimeEntry } from "../entities/TimeEntry";

export interface ITimeEntryRepository {
  findById(id: string): Promise<TimeEntry | null>;
  findByUserAndDateRange(userId: string, from: Date, to: Date): Promise<TimeEntry[]>;
  findByProjectId(projectId: string): Promise<TimeEntry[]>;
  findPendingByManager(): Promise<TimeEntry[]>;
  save(entry: TimeEntry): Promise<TimeEntry>;
  update(entry: TimeEntry): Promise<TimeEntry>;
  delete(id: string): Promise<void>;
}
