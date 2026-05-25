import { injectable, inject } from "tsyringe";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class RemoveProjectMemberUseCase {
  constructor(@inject("IProjectRepository") private projectRepo: IProjectRepository) {}

  async execute(projectId: string, userId: string) {
    const project = await this.projectRepo.findById(projectId);
    if (!project) throw new AppError(404, "Project not found");

    const idx = project.members.findIndex((m) => m.user.id === userId);
    if (idx === -1) throw new AppError(404, "Member not found in project");

    project.members.splice(idx, 1);
    await this.projectRepo.update(project);
  }
}
