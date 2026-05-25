import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { IRoleRepository } from "../../../domain/repositories/IRoleRepository";
import { IPasswordHasher } from "../../../domain/interfaces/IPasswordHasher";
import { User } from "../../../domain/entities/User";
import { Email } from "../../../domain/value-objects/Email";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class CreateUserUseCase {
  constructor(
    @inject("IUserRepository") private userRepo: IUserRepository,
    @inject("IRoleRepository") private roleRepo: IRoleRepository,
    @inject("IPasswordHasher") private passwordHasher: IPasswordHasher
  ) {}

  async execute(dto: { email: string; password: string; firstName: string; lastName: string; roleId: string }) {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) throw new AppError(409, "Email already in use");

    const role = await this.roleRepo.findById(dto.roleId);
    if (!role) throw new AppError(404, "Role not found");

    const email = Email.create(dto.email);
    const passwordHash = await this.passwordHasher.hash(dto.password);

    const user = new User(
      uuid(), email, passwordHash, dto.firstName, dto.lastName,
      null, role, true, new Date(), new Date()
    );

    return this.userRepo.save(user);
  }
}
