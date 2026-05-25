import { Response, NextFunction } from "express";
import { injectable, container } from "tsyringe";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { AuthRequest } from "../middleware/authMiddleware";
import { IRegionRepository } from "../../domain/repositories/IRegionRepository";
import { ILocationRepository } from "../../domain/repositories/ILocationRepository";
import { IFieldRepository } from "../../domain/repositories/IFieldRepository";
import { ISeniorityRepository } from "../../domain/repositories/ISeniorityRepository";
import { IClientRepository } from "../../domain/repositories/IClientRepository";
import { Region } from "../../domain/entities/Region";
import { Location } from "../../domain/entities/Location";
import { Field } from "../../domain/entities/Field";
import { Seniority } from "../../domain/entities/Seniority";
import { Client } from "../../domain/entities/Client";
import { AppError } from "../middleware/errorHandler";

@injectable()
export class LookupController {
  // === REGIONS ===
  async listRegions(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IRegionRepository>("IRegionRepository");
      res.json(await repo.findAll());
    } catch (err) { next(err); }
  }

  async createRegion(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IRegionRepository>("IRegionRepository");
      const entity = new Region(uuid(), name, new Date(), new Date());
      res.status(201).json(await repo.save(entity));
    } catch (err) { next(err); }
  }

  async updateRegion(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IRegionRepository>("IRegionRepository");
      const region = await repo.findById(req.params.id);
      if (!region) throw new AppError(404, "Region not found");
      region.name = name;
      region.updatedAt = new Date();
      res.json(await repo.update(region));
    } catch (err) { next(err); }
  }

  async deleteRegion(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IRegionRepository>("IRegionRepository");
      await repo.delete(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  // === LOCATIONS ===
  async listLocations(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<ILocationRepository>("ILocationRepository");
      res.json(await repo.findAll());
    } catch (err) { next(err); }
  }

  async createLocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = z.object({ name: z.string().min(1), regionId: z.string().uuid() }).parse(req.body);
      const repo = container.resolve<ILocationRepository>("ILocationRepository");
      const regionRepo = container.resolve<IRegionRepository>("IRegionRepository");
      const region = await regionRepo.findById(dto.regionId);
      if (!region) throw new AppError(404, "Region not found");
      const entity = new Location(uuid(), dto.name, region, new Date(), new Date());
      res.status(201).json(await repo.save(entity));
    } catch (err) { next(err); }
  }

  async updateLocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<ILocationRepository>("ILocationRepository");
      const entity = await repo.findById(req.params.id);
      if (!entity) throw new AppError(404, "Location not found");
      entity.name = name;
      entity.updatedAt = new Date();
      res.json(await repo.update(entity));
    } catch (err) { next(err); }
  }

  async deleteLocation(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<ILocationRepository>("ILocationRepository");
      await repo.delete(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  // === FIELDS ===
  async listFields(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IFieldRepository>("IFieldRepository");
      res.json(await repo.findAll());
    } catch (err) { next(err); }
  }

  async createField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IFieldRepository>("IFieldRepository");
      const entity = new Field(uuid(), dto.name, dto.name.toLowerCase().replace(/\s+/g, "_"), false, new Date(), new Date());
      res.status(201).json(await repo.save(entity));
    } catch (err) { next(err); }
  }

  async updateField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IFieldRepository>("IFieldRepository");
      const entity = await repo.findById(req.params.id);
      if (!entity) throw new AppError(404, "Field not found");
      entity.name = name;
      entity.normalizedName = name.toLowerCase().replace(/\s+/g, "_");
      entity.updatedAt = new Date();
      res.json(await repo.update(entity));
    } catch (err) { next(err); }
  }

  async deleteField(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IFieldRepository>("IFieldRepository");
      await repo.delete(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  // === SENIORITIES ===
  async listSeniorities(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<ISeniorityRepository>("ISeniorityRepository");
      res.json(await repo.findAll());
    } catch (err) { next(err); }
  }

  async createSeniority(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<ISeniorityRepository>("ISeniorityRepository");
      const entity = new Seniority(uuid(), name, false, new Date(), new Date());
      res.status(201).json(await repo.save(entity));
    } catch (err) { next(err); }
  }

  async updateSeniority(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<ISeniorityRepository>("ISeniorityRepository");
      const entity = await repo.findById(req.params.id);
      if (!entity) throw new AppError(404, "Seniority not found");
      entity.name = name;
      entity.updatedAt = new Date();
      res.json(await repo.update(entity));
    } catch (err) { next(err); }
  }

  async deleteSeniority(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<ISeniorityRepository>("ISeniorityRepository");
      await repo.delete(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  // === CLIENTS ===
  async listClients(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IClientRepository>("IClientRepository");
      res.json(await repo.findAll());
    } catch (err) { next(err); }
  }

  async createClient(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IClientRepository>("IClientRepository");
      const entity = new Client(uuid(), name, false, new Date(), new Date());
      res.status(201).json(await repo.save(entity));
    } catch (err) { next(err); }
  }

  async updateClient(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
      const repo = container.resolve<IClientRepository>("IClientRepository");
      const entity = await repo.findById(req.params.id);
      if (!entity) throw new AppError(404, "Client not found");
      entity.name = name;
      entity.updatedAt = new Date();
      res.json(await repo.update(entity));
    } catch (err) { next(err); }
  }

  async deleteClient(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const repo = container.resolve<IClientRepository>("IClientRepository");
      await repo.delete(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
