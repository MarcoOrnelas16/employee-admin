import { User } from "./User";
import { Project } from "./Project";
import { TimeEntryItem } from "./TimeEntryItem";

export type TimeEntryStatus = "pending" | "approved" | "rejected";

export class TimeEntry {
  constructor(
    public readonly id: string,
    public user: User,
    public project: Project,
    public date: Date,
    public status: TimeEntryStatus,
    public approvedBy: User | null,
    public approvedAt: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public items: TimeEntryItem[] = []
  ) {}

  get totalHours(): number {
    return this.items.reduce((sum, item) => sum + item.hours, 0);
  }

  approve(approver: User): void {
    this.status = "approved";
    this.approvedBy = approver;
    this.approvedAt = new Date();
    this.updatedAt = new Date();
  }

  reject(): void {
    this.status = "rejected";
    this.updatedAt = new Date();
  }
}
