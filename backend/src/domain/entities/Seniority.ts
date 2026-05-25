export class Seniority {
  constructor(
    public readonly id: string,
    public name: string,
    public isApproved: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
