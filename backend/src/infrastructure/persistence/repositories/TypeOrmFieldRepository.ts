import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { FieldEntity } from "../entities/FieldEntity";
import { IFieldRepository } from "../../../domain/repositories/IFieldRepository";
import { Field } from "../../../domain/entities/Field";

@injectable()
export class TypeOrmFieldRepository implements IFieldRepository {
  private repo: Repository<FieldEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(FieldEntity);
  }

  private toDomain(entity: FieldEntity): Field {
    return Object.assign(new Field("", "", "", false, new Date(), new Date()), entity) as unknown as Field;
  }

  async findById(id: string): Promise<Field | null> {
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Field[]> {
    const entities = await this.repo.find();
    return entities.map((e) => this.toDomain(e));
  }

  async save(field: Field): Promise<Field> {
    const entity = this.repo.create(field as any) as any;
    const saved = await this.repo.save(entity) as any;
    return this.toDomain(saved);
  }

  async update(field: Field): Promise<Field> {
    await this.repo.update(field.id, { ...field } as any);
    return field;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
