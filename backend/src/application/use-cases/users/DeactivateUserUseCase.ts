import { injectable, inject } from "tsyringe";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class DeactivateUserUseCase {
  constructor(@inject("IUserRepository") private userRepo: IUserRepository) {}

  async execute(id: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new AppError(404, "User not found");
    user.deactivate();
    return this.userRepo.update(user);
  }
}
