import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { ProjectMember } from "../../../domain/entities/Project";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class AddProjectMemberUseCase {
  constructor(
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IUserRepository") private userRepo: IUserRepository
  ) {}

  async execute(projectId: string, dto: { userId: string; roleInProject?: string }) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) throw new AppError(404, "Project not found");

    const user = await this.userRepo.findById(dto.userId);
    if (!user) throw new AppError(404, "User not found");

    const member = new ProjectMember(uuid(), projectId, user, dto.roleInProject || null, new Date());
    project.members.push(member);

    await this.projectRepo.update(project);
    return member;
  }
}
