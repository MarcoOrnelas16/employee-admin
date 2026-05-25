import { injectable, inject } from "tsyringe";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class UpdateUserUseCase {
  constructor(@inject("IUserRepository") private userRepo: IUserRepository) {}

  async execute(id: string, dto: { firstName?: string; lastName?: string; avatarUrl?: string | null }) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new AppError(404, "User not found");
    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl;
    user.updatedAt = new Date();
    return this.userRepo.update(user);
  }
}
