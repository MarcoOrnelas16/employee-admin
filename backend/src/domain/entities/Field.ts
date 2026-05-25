export class Field {
  constructor(
    public readonly id: string,
    public name: string,
    public normalizedName: string,
    public isApproved: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
