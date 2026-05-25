import { injectable, inject } from "tsyringe";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { IClientRepository } from "../../../domain/repositories/IClientRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class UpdateProjectUseCase {
  constructor(
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IClientRepository") private clientRepo: IClientRepository
  ) {}

  async execute(id: string, dto: { clientId?: string; name?: string; description?: string | null; startDate?: string | null; endDate?: string | null }) {
    const project = await this.projectRepo.findById(id);
    if (!project) throw new AppError(404, "Project not found");

    if (dto.clientId) {
      const client = await this.clientRepo.findById(dto.clientId);
      if (!client) throw new AppError(404, "Client not found");
      project.client = client;
    }
    if (dto.name !== undefined) project.name = dto.name;
    if (dto.description !== undefined) project.description = dto.description;
    if (dto.startDate !== undefined) project.startDate = dto.startDate ? new Date(dto.startDate) : null;
    if (dto.endDate !== undefined) project.endDate = dto.endDate ? new Date(dto.endDate) : null;
    project.updatedAt = new Date();

    return this.projectRepo.update(project);
  }
}
