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
    if (this.status !== "pending") {
      throw new Error(`Cannot approve time entry in status: ${this.status}`);
    }
    this.status = "approved";
    this.approvedBy = approver;
    this.approvedAt = new Date();
    this.updatedAt = new Date();
  }

  reject(): void {
    if (this.status !== "pending") {
      throw new Error(`Cannot reject time entry in status: ${this.status}`);
    }
    this.status = "rejected";
    this.updatedAt = new Date();
  }
}
