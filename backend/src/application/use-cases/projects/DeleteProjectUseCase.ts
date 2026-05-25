import { injectable, inject } from "tsyringe";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class DeleteProjectUseCase {
  constructor(@inject("IProjectRepository") private projectRepo: IProjectRepository) {}

  async execute(id: string) {
    const project = await this.projectRepo.findById(id);
    if (!project) throw new AppError(404, "Project not found");
    await this.projectRepo.delete(id);
  }
}
