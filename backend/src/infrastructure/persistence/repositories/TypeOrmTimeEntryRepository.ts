import { injectable } from "tsyringe";
import { Repository, Between } from "typeorm";
import { AppDataSource } from "../dataSource";
import { TimeEntryEntity } from "../entities/TimeEntryEntity";
import { ITimeEntryRepository } from "../../../domain/repositories/ITimeEntryRepository";
import { TimeEntry } from "../../../domain/entities/TimeEntry";

@injectable()
export class TypeOrmTimeEntryRepository implements ITimeEntryRepository {
  private repo: Repository<TimeEntryEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(TimeEntryEntity);
  }

  private toDomain(entity: TimeEntryEntity): TimeEntry {
    return Object.assign(new TimeEntry("", null as any, null as any, new Date(), "pending", null, null, new Date(), new Date(), []), entity) as unknown as TimeEntry;
  }

  async findById(id: string): Promise<TimeEntry | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["user", "project", "project.client", "approvedBy", "items"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUserAndDateRange(userId: string, from: Date, to: Date): Promise<TimeEntry[]> {
    const entities = await this.repo.find({
      where: { user: { id: userId }, date: Between(from, to) },
      relations: ["user", "project", "project.client", "approvedBy", "items"],
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findByProjectId(projectId: string): Promise<TimeEntry[]> {
    const entities = await this.repo.find({
      where: { project: { id: projectId } },
      relations: ["user", "project", "project.client", "approvedBy", "items"],
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findPendingByManager(): Promise<TimeEntry[]> {
    const entities = await this.repo.find({
      where: { status: "pending" },
      relations: ["user", "project", "project.client", "approvedBy", "items"],
    });
    return entities.map((e) => this.toDomain(e));
  }

  async save(entry: TimeEntry): Promise<TimeEntry> {
    const entity = this.repo.create(entry as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(entry: TimeEntry): Promise<TimeEntry> {
    await this.repo.update(entry.id, { ...entry } as any);
    return entry;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
