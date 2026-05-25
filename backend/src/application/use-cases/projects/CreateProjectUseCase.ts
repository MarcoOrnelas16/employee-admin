import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { IClientRepository } from "../../../domain/repositories/IClientRepository";
import { Project } from "../../../domain/entities/Project";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class CreateProjectUseCase {
  constructor(
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IClientRepository") private clientRepo: IClientRepository
  ) {}

  async execute(dto: { clientId: string; name: string; description?: string; startDate?: string; endDate?: string }) {
    const client = await this.clientRepo.findById(dto.clientId);
    if (!client) throw new AppError(404, "Client not found");

    const project = new Project(
      uuid(), client, dto.name, dto.description || null,
      dto.startDate ? new Date(dto.startDate) : null,
      dto.endDate ? new Date(dto.endDate) : null,
      new Date(), new Date()
    );

    return this.projectRepo.save(project);
  }
}
