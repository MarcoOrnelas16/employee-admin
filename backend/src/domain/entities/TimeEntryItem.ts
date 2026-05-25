export class TimeEntryItem {
  constructor(
    public readonly id: string,
    public readonly timeEntryId: string,
    public hours: number,
    public taskDescription: string,
    public notes: string | null,
    public isHappy: boolean | null,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
