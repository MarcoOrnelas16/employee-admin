import { Region } from "../entities/Region";

export interface IRegionRepository {
  findById(id: string): Promise<Region | null>;
  findAll(): Promise<Region[]>;
  save(region: Region): Promise<Region>;
  update(region: Region): Promise<Region>;
  delete(id: string): Promise<void>;
}
