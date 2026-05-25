import { Permission } from "./Permission";

export class Role {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public description: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public permissions: Permission[] = []
  ) {}

  hasPermission(resource: string, action: string): boolean {
    return this.permissions.some(
      (p) => p.resource === resource && p.action === action
    );
  }
}
