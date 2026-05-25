import { Seniority } from "../entities/Seniority";

export interface ISeniorityRepository {
  findById(id: string): Promise<Seniority | null>;
  findAll(): Promise<Seniority[]>;
  save(seniority: Seniority): Promise<Seniority>;
  update(seniority: Seniority): Promise<Seniority>;
  delete(id: string): Promise<void>;
}
