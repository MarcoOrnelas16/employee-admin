import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { SeniorityEntity } from "../entities/SeniorityEntity";
import { ISeniorityRepository } from "../../../domain/repositories/ISeniorityRepository";
import { Seniority } from "../../../domain/entities/Seniority";

@injectable()
export class TypeOrmSeniorityRepository implements ISeniorityRepository {
  private repo: Repository<SeniorityEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(SeniorityEntity);
  }

  private toDomain(entity: SeniorityEntity): Seniority {
    return Object.assign(new Seniority("", "", false, new Date(), new Date()), entity) as unknown as Seniority;
  }

  async findById(id: string): Promise<Seniority | null> {
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Seniority[]> {
    const entities = await this.repo.find();
    return entities.map((e) => this.toDomain(e));
  }

  async save(seniority: Seniority): Promise<Seniority> {
    const entity = this.repo.create(seniority as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(seniority: Seniority): Promise<Seniority> {
    await this.repo.update(seniority.id, { ...seniority } as any);
    return seniority;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
