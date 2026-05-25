import { Field } from "../entities/Field";

export interface IFieldRepository {
  findById(id: string): Promise<Field | null>;
  findAll(): Promise<Field[]>;
  save(field: Field): Promise<Field>;
  update(field: Field): Promise<Field>;
  delete(id: string): Promise<void>;
}
