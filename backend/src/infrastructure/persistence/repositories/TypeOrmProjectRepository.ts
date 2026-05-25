import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { ProjectEntity } from "../entities/ProjectEntity";
import { IProjectRepository } from "../../../domain/repositories/IProjectRepository";
import { Project } from "../../../domain/entities/Project";

@injectable()
export class TypeOrmProjectRepository implements IProjectRepository {
  private repo: Repository<ProjectEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(ProjectEntity);
  }

  private toDomain(entity: ProjectEntity): Project {
    return Object.assign(new Project("", null as any, "", null, null, null, new Date(), new Date(), []), entity) as unknown as Project;
  }

  async findById(id: string): Promise<Project | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["client", "members", "members.user"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Project[]> {
    const entities = await this.repo.find({ relations: ["client", "members", "members.user"] });
    return entities.map((e) => this.toDomain(e));
  }

  async findByUserId(userId: string): Promise<Project[]> {
    const entities = await this.repo.createQueryBuilder("project")
      .innerJoin("project.members", "member")
      .where("member.user_id = :userId", { userId })
      .leftJoinAndSelect("project.client", "client")
      .leftJoinAndSelect("project.members", "members")
      .leftJoinAndSelect("members.user", "user")
      .getMany();
    return entities.map((e) => this.toDomain(e));
  }

  async save(project: Project): Promise<Project> {
    const entity = this.repo.create(project as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(project: Project): Promise<Project> {
    await this.repo.update(project.id, { ...project } as any);
    return project;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
