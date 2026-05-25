import { injectable, inject } from "tsyringe";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";

@injectable()
export class ListProjectsUseCase {
  constructor(@inject("IProjectRepository") private projectRepo: IProjectRepository) {}

  async execute() {
    return this.projectRepo.findAll();
  }
}
