import { container } from "tsyringe";
import { IUserRepository } from "../../domain/repositories/IUserRepository";
import { TypeOrmUserRepository } from "../persistence/repositories/TypeOrmUserRepository";
import { IRoleRepository } from "../../domain/repositories/IRoleRepository";
import { TypeOrmRoleRepository } from "../persistence/repositories/TypeOrmRoleRepository";
import { IProjectRepository } from "../../domain/repositories/IProjectRepository";
import { TypeOrmProjectRepository } from "../persistence/repositories/TypeOrmProjectRepository";
import { ITimeEntryRepository } from "../../domain/repositories/ITimeEntryRepository";
import { TypeOrmTimeEntryRepository } from "../persistence/repositories/TypeOrmTimeEntryRepository";
import { IClientRepository } from "../../domain/repositories/IClientRepository";
import { TypeOrmClientRepository } from "../persistence/repositories/TypeOrmClientRepository";
import { IRegionRepository } from "../../domain/repositories/IRegionRepository";
import { TypeOrmRegionRepository } from "../persistence/repositories/TypeOrmRegionRepository";
import { IAuthService } from "../../domain/interfaces/IAuthService";
import { JwtService } from "../auth/JwtService";
import { IPasswordHasher } from "../../domain/interfaces/IPasswordHasher";
import { BcryptPasswordHasher } from "../auth/BcryptPasswordHasher";
import { ILocationRepository } from "../../domain/repositories/ILocationRepository";
import { TypeOrmLocationRepository } from "../persistence/repositories/TypeOrmLocationRepository";
import { IFieldRepository } from "../../domain/repositories/IFieldRepository";
import { TypeOrmFieldRepository } from "../persistence/repositories/TypeOrmFieldRepository";
import { ISeniorityRepository } from "../../domain/repositories/ISeniorityRepository";
import { TypeOrmSeniorityRepository } from "../persistence/repositories/TypeOrmSeniorityRepository";

export function registerDependencies(): void {
  container.registerSingleton<IUserRepository>("IUserRepository", TypeOrmUserRepository);
  container.registerSingleton<IRoleRepository>("IRoleRepository", TypeOrmRoleRepository);
  container.registerSingleton<IProjectRepository>("IProjectRepository", TypeOrmProjectRepository);
  container.registerSingleton<ITimeEntryRepository>("ITimeEntryRepository", TypeOrmTimeEntryRepository);
  container.registerSingleton<IClientRepository>("IClientRepository", TypeOrmClientRepository);
  container.registerSingleton<IRegionRepository>("IRegionRepository", TypeOrmRegionRepository);
  container.registerSingleton<ILocationRepository>("ILocationRepository", TypeOrmLocationRepository);
  container.registerSingleton<IFieldRepository>("IFieldRepository", TypeOrmFieldRepository);
  container.registerSingleton<ISeniorityRepository>("ISeniorityRepository", TypeOrmSeniorityRepository);
  container.registerSingleton<IAuthService>("IAuthService", JwtService);
  container.registerSingleton<IPasswordHasher>("IPasswordHasher", BcryptPasswordHasher);
}
