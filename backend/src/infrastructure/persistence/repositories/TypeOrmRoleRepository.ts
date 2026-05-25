import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { RoleEntity } from "../entities/RoleEntity";
import { IRoleRepository } from "../../../domain/repositories/IRoleRepository";
import { Role } from "../../../domain/entities/Role";

@injectable()
export class TypeOrmRoleRepository implements IRoleRepository {
  private repo: Repository<RoleEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(RoleEntity);
  }

  private toDomain(entity: RoleEntity): Role {
    return Object.assign(new Role("", "", null, new Date(), new Date(), []), entity) as unknown as Role;
  }

  async findById(id: string): Promise<Role | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["permissions"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findByName(name: string): Promise<Role | null> {
    const entity = await this.repo.findOne({ where: { name }, relations: ["permissions"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Role[]> {
    const entities = await this.repo.find({ relations: ["permissions"] });
    return entities.map((e) => this.toDomain(e));
  }

  async save(role: Role): Promise<Role> {
    const entity = this.repo.create(role as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }
}
