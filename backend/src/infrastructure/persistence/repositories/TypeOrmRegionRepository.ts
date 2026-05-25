import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { RegionEntity } from "../entities/RegionEntity";
import { IRegionRepository } from "../../../domain/repositories/IRegionRepository";
import { Region } from "../../../domain/entities/Region";

@injectable()
export class TypeOrmRegionRepository implements IRegionRepository {
  private repo: Repository<RegionEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(RegionEntity);
  }

  private toDomain(entity: RegionEntity): Region {
    return Object.assign(new Region("", "", new Date(), new Date()), entity) as unknown as Region;
  }

  async findById(id: string): Promise<Region | null> {
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Region[]> {
    const entities = await this.repo.find();
    return entities.map((e) => this.toDomain(e));
  }

  async save(region: Region): Promise<Region> {
    const entity = this.repo.create(region as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(region: Region): Promise<Region> {
    await this.repo.update(region.id, { ...region } as any);
    return region;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
