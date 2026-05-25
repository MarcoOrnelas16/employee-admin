export class Permission {
  constructor(
    public readonly id: string,
    public readonly resource: string,
    public readonly action: string,
    public description: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
