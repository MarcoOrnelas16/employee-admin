import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { LocationEntity } from "../entities/LocationEntity";
import { ILocationRepository } from "../../../domain/repositories/ILocationRepository";
import { Location } from "../../../domain/entities/Location";

@injectable()
export class TypeOrmLocationRepository implements ILocationRepository {
  private repo: Repository<LocationEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(LocationEntity);
  }

  private toDomain(entity: LocationEntity): Location {
    return Object.assign(new Location("", "", null as any, new Date(), new Date()), entity) as unknown as Location;
  }

  async findById(id: string): Promise<Location | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["region"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Location[]> {
    const entities = await this.repo.find({ relations: ["region"] });
    return entities.map((e) => this.toDomain(e));
  }

  async save(location: Location): Promise<Location> {
    const entity = this.repo.create(location as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(location: Location): Promise<Location> {
    await this.repo.update(location.id, { ...location } as any);
    return location;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
