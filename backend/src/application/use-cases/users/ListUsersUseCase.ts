import { injectable, inject } from "tsyringe";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";

@injectable()
export class ListUsersUseCase {
  constructor(@inject("IUserRepository") private userRepo: IUserRepository) {}

  async execute() {
    return this.userRepo.findAll();
  }
}
