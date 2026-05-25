import { Client } from "./Client";
import { User } from "./User";

export class Project {
  constructor(
    public readonly id: string,
    public client: Client,
    public name: string,
    public description: string | null,
    public startDate: Date | null,
    public endDate: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public members: ProjectMember[] = []
  ) {}
}

export class ProjectMember {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly user: User,
    public roleInProject: string | null,
    public readonly createdAt: Date
  ) {}
}
