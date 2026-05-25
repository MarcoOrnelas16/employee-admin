import { Role } from "./Role";
import { Profile } from "./Profile";
import { Email } from "../value-objects/Email";

export class User {
  constructor(
    public readonly id: string,
    public email: Email,
    public passwordHash: string,
    public firstName: string,
    public lastName: string,
    public avatarUrl: string | null,
    public role: Role,
    public isActive: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public profile?: Profile
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  activate(): void {
    this.isActive = true;
    this.updatedAt = new Date();
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  updateProfile(profile: Profile): void {
    this.profile = profile;
    this.updatedAt = new Date();
  }
}
