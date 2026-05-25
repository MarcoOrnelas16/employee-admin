import { injectable, inject } from "tsyringe";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { IAuthService, TokenPair } from "../../../domain/interfaces/IAuthService";
import { IPasswordHasher } from "../../../domain/interfaces/IPasswordHasher";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class LoginUseCase {
  constructor(
    @inject("IUserRepository") private userRepo: IUserRepository,
    @inject("IAuthService") private authService: IAuthService,
    @inject("IPasswordHasher") private passwordHasher: IPasswordHasher
  ) {}

  async execute(email: string, password: string): Promise<TokenPair> {
    const user = await this.userRepo.findByEmail(email);
    if (!user || !(await this.passwordHasher.compare(password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }
    if (!user.isActive) throw new AppError(403, "Account is deactivated");
    return this.authService.generateTokens(user.id, user.role.name);
  }
}
