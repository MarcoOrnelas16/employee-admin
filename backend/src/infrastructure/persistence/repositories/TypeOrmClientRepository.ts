import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { ClientEntity } from "../entities/ClientEntity";
import { IClientRepository } from "../../../domain/repositories/IClientRepository";
import { Client } from "../../../domain/entities/Client";

@injectable()
export class TypeOrmClientRepository implements IClientRepository {
  private repo: Repository<ClientEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(ClientEntity);
  }

  private toDomain(entity: ClientEntity): Client {
    return Object.assign(new Client("", "", false, new Date(), new Date()), entity) as unknown as Client;
  }

  async findById(id: string): Promise<Client | null> {
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Client[]> {
    const entities = await this.repo.find();
    return entities.map((e) => this.toDomain(e));
  }

  async save(client: Client): Promise<Client> {
    const entity = this.repo.create(client as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(client: Client): Promise<Client> {
    await this.repo.update(client.id, { ...client } as any);
    return client;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
