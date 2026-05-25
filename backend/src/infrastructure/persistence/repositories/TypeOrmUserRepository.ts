import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { UserEntity } from "../entities/UserEntity";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { User } from "../../../domain/entities/User";

@injectable()
export class TypeOrmUserRepository implements IUserRepository {
  private repo: Repository<UserEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(UserEntity);
  }

  private toDomain(entity: UserEntity): User {
    return Object.assign(new User("" as any, null as any, "", "", "", null, null as any, false, new Date(), new Date()), entity) as unknown as User;
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["role", "role.permissions", "profile"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repo.findOne({ where: { email }, relations: ["role", "role.permissions"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<User[]> {
    const entities = await this.repo.find({ relations: ["role", "role.permissions", "profile"] });
    return entities.map((e) => this.toDomain(e));
  }

  async save(user: User): Promise<User> {
    const entity = this.repo.create(user as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(user: User): Promise<User> {
    await this.repo.update(user.id, { ...user } as any);
    return user;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
