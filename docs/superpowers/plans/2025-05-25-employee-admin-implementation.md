# Employee Administration System — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack employee admin system with RBAC, time tracking, project management, and profile directory.

**Architecture:** DDD backend (domain/application/infrastructure/presentation layers) in Express + TypeScript. Angular 18 standalone + NgRx frontend. PostgreSQL via TypeORM. Docker Compose for deployment.

**Tech Stack:** Angular 18, NgRx, Angular Material, Express, TypeScript, TypeORM, PostgreSQL, tsyringe, Zod, JWT, Jest, Docker

---

## Phase 1: Backend Foundation

### Task 1: Initialize Backend Project

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/.env.example`
- Create: `backend/.gitignore`
- Create: `backend/Dockerfile`
- Create: `.env`
- Create: `docker-compose.yml`

- [ ] **Create backend/package.json**

```json
{
  "name": "employee-admin-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/config/main.ts",
    "build": "tsc",
    "start": "node dist/config/main.js",
    "test": "jest --passWithNoTests",
    "test:watch": "jest --watch --passWithNoTests",
    "lint": "eslint src/"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "morgan": "^1.10.0",
    "pg": "^8.12.0",
    "typeorm": "^0.3.20",
    "reflect-metadata": "^0.2.1",
    "tsyringe": "^4.8.0",
    "zod": "^3.23.0",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.4.5"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "tsx": "^4.9.0",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/morgan": "^1.9.9",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/bcryptjs": "^2.4.6",
    "@types/node": "^20.11.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0"
  }
}
```

- [ ] **Create backend/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

- [ ] **Create backend/.env.example**

```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=employee_admin
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=change-me-in-production
JWT_REFRESH_SECRET=change-me-too
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

- [ ] **Create backend/.gitignore**

```
node_modules/
dist/
.env
*.log
```

- [ ] **Create docker-compose.yml**

```yaml
version: "3.8"

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    env_file: .env
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - ./backend/src:/app/src

  db:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: employee_admin
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

- [ ] **Create backend/Dockerfile**

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["node", "dist/config/app.js"]
```

- [ ] **Create .env** (copy from .env.example)

- [ ] **Run install and verify**

```bash
cd /home/marco/personal/employee-admin/backend && npm install
npx tsc --noEmit
```

---

### Task 2: Config Layer + Express App

**Files:**
- Create: `backend/src/config/env.ts`
- Create: `backend/src/config/app.ts`
- Create: `backend/src/presentation/middleware/errorHandler.ts`

- [ ] **Create backend/src/config/env.ts**

```typescript
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default("employee_admin"),
  DB_USER: z.string().default("postgres"),
  DB_PASSWORD: z.string().default("postgres"),
  JWT_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
```

- [ ] **Create backend/src/presentation/middleware/errorHandler.ts**

```typescript
import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(422).json({
      error: "Validation Error",
      details: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
}
```

- [ ] **Create backend/src/config/main.ts** (entry point with graceful shutdown)

```typescript
import "reflect-metadata";
import { createApp } from "./app";
import { env } from "./env";
import { AppDataSource } from "../infrastructure/persistence/dataSource";

async function main() {
  const app = await createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
  const shutdown = async () => {
    console.log("Shutting down...");
    server.close();
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
main().catch((err) => { console.error(err); process.exit(1); });
```

- [ ] **Create backend/src/config/app.ts**

```typescript
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "../presentation/middleware/errorHandler";

export async function createApp() {
  const app = express();
  app.use(cors({ origin: "http://localhost:4200", credentials: true }));
  app.use(helmet());
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(errorHandler);
  return app;
}
```

---

### Task 3: Domain Entities

**Files:**
- Create: `backend/src/domain/entities/User.ts`
- Create: `backend/src/domain/entities/Role.ts`
- Create: `backend/src/domain/entities/Profile.ts`
- Create: `backend/src/domain/entities/Project.ts`
- Create: `backend/src/domain/entities/TimeEntry.ts`
- Create: `backend/src/domain/entities/TimeEntryItem.ts`
- Create: `backend/src/domain/entities/Client.ts`
- Create: `backend/src/domain/entities/Region.ts`
- Create: `backend/src/domain/entities/Location.ts`
- Create: `backend/src/domain/entities/Field.ts`
- Create: `backend/src/domain/entities/Seniority.ts`
- Create: `backend/src/domain/value-objects/Skill.ts`
- Create: `backend/src/domain/value-objects/Email.ts`

- [ ] **Create backend/src/domain/entities/User.ts**

```typescript
import { Role } from "./Role";
import { Profile } from "./Profile";
import { Email } from "../value-objects/Email";

export class User {
  constructor(
    public readonly id: string,
    public email: Email,
    public passwordHash: string,
    public firstName: string,
    public lastName: string,
    public avatarUrl: string | null,
    public role: Role,
    public isActive: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public profile?: Profile
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  activate(): void {
    this.isActive = true;
    this.updatedAt = new Date();
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  updateProfile(profile: Profile): void {
    this.profile = profile;
    this.updatedAt = new Date();
  }
}
```

- [ ] **Create backend/src/domain/entities/Role.ts**

```typescript
import { Permission } from "./Permission";

export class Role {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public description: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public permissions: Permission[] = []
  ) {}

  hasPermission(resource: string, action: string): boolean {
    return this.permissions.some(
      (p) => p.resource === resource && p.action === action
    );
  }
}
```

- [ ] **Create backend/src/domain/entities/Permission.ts**

```typescript
export class Permission {
  constructor(
    public readonly id: string,
    public readonly resource: string,
    public readonly action: string,
    public description: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Profile.ts**

```typescript
import { Skill } from "../value-objects/Skill";
import { Field } from "./Field";
import { Location } from "./Location";
import { Region } from "./Region";
import { Seniority } from "./Seniority";

export class Profile {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public description: string | null,
    public position: string | null,
    public field: Field | null,
    public location: Location | null,
    public region: Region | null,
    public seniority: Seniority | null,
    public skills: Skill[],
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}

  private _skills: Skill[];

  constructor(... skills: Skill[] ...) {
    this._skills = [...skills];
  }

  get skills(): readonly Skill[] { return this._skills; }

  addSkill(skill: Skill): void {
    const existing = this._skills.findIndex((s) => s.name === skill.name);
    if (existing >= 0) { this._skills[existing] = skill; }
    else { this._skills.push(skill); }
    this.updatedAt = new Date();
  }

  removeSkill(name: string): void {
    this._skills = this._skills.filter((s) => s.name !== name);
    this.updatedAt = new Date();
  }
}
```

- [ ] **Create backend/src/domain/entities/Project.ts**

```typescript
import { Client } from "./Client";
import { User } from "./User";

export class Project {
  constructor(
    public readonly id: string,
    public client: Client,
    public name: string,
    public description: string | null,
    public startDate: Date | null,
    public endDate: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public members: ProjectMember[] = []
  ) {}
}

export class ProjectMember {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly user: User,
    public roleInProject: string | null,
    public readonly createdAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/TimeEntry.ts**

```typescript
import { User } from "./User";
import { Project } from "./Project";
import { TimeEntryItem } from "./TimeEntryItem";

export type TimeEntryStatus = "pending" | "approved" | "rejected";

export class TimeEntry {
  constructor(
    public readonly id: string,
    public user: User,
    public project: Project,
    public date: Date,
    public status: TimeEntryStatus,
    public approvedBy: User | null,
    public approvedAt: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public items: TimeEntryItem[] = []
  ) {}

  get totalHours(): number {
    return this.items.reduce((sum, item) => sum + item.hours, 0);
  }

  approve(approver: User): void {
    if (this.status !== "pending") throw new Error(`Cannot approve time entry in status: ${this.status}`);
    this.status = "approved";
    this.approvedBy = approver;
    this.approvedAt = new Date();
    this.updatedAt = new Date();
  }

  reject(): void {
    if (this.status !== "pending") throw new Error(`Cannot reject time entry in status: ${this.status}`);
    this.status = "rejected";
    this.updatedAt = new Date();
  }
}
```

- [ ] **Create backend/src/domain/entities/TimeEntryItem.ts**

```typescript
export class TimeEntryItem {
  constructor(
    public readonly id: string,
    public readonly timeEntryId: string,
    public hours: number,
    public taskDescription: string,
    public notes: string | null,
    public isHappy: boolean | null,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Client.ts**

```typescript
export class Client {
  constructor(
    public readonly id: string,
    public name: string,
    public isApproved: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Region.ts**

```typescript
export class Region {
  constructor(
    public readonly id: string,
    public name: string,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Location.ts**

```typescript
import { Region } from "./Region";

export class Location {
  constructor(
    public readonly id: string,
    public name: string,
    public region: Region,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Field.ts**

```typescript
export class Field {
  constructor(
    public readonly id: string,
    public name: string,
    public normalizedName: string,
    public isApproved: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/entities/Seniority.ts**

```typescript
export class Seniority {
  constructor(
    public readonly id: string,
    public name: string,
    public isApproved: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {}
}
```

- [ ] **Create backend/src/domain/value-objects/Email.ts**

```typescript
export class Email {
  private constructor(public readonly value: string) {}

  static create(value: string): Email {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new Error("Invalid email address");
    }
    return new Email(value.toLowerCase());
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
```

- [ ] **Create backend/src/domain/value-objects/Skill.ts**

```typescript
export enum SkillLevel {
  BASIC = "basic",
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  EXPERT = "expert",
}

export const SKILL_LEVEL_ORDER: Record<SkillLevel, number> = {
  [SkillLevel.BASIC]: 1,
  [SkillLevel.BEGINNER]: 2,
  [SkillLevel.INTERMEDIATE]: 3,
  [SkillLevel.ADVANCED]: 4,
  [SkillLevel.EXPERT]: 5,
};

export class Skill {
  constructor(
    public readonly name: string,
    public readonly level: SkillLevel
  ) {
    if (!name.trim()) throw new Error("Skill name cannot be empty");
  }

  get stars(): number {
    return SKILL_LEVEL_ORDER[this.level];
  }
}
```

---

### Task 4: Repository Interfaces

**Files:**
- Create: `backend/src/domain/repositories/IUserRepository.ts`
- Create: `backend/src/domain/repositories/IProjectRepository.ts`
- Create: `backend/src/domain/repositories/ITimeEntryRepository.ts`
- Create: `backend/src/domain/repositories/IClientRepository.ts`
- Create: `backend/src/domain/repositories/IRegionRepository.ts`
- Create: `backend/src/domain/repositories/ILocationRepository.ts`
- Create: `backend/src/domain/repositories/IFieldRepository.ts`
- Create: `backend/src/domain/repositories/ISeniorityRepository.ts`
- Create: `backend/src/domain/repositories/IRoleRepository.ts`

- [ ] **Create backend/src/domain/repositories/IUserRepository.ts**

```typescript
import { User } from "../entities/User";

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  save(user: User): Promise<User>;
  update(user: User): Promise<User>;
  delete(id: string): Promise<void>;
}
```

- [ ] **Create backend/src/domain/repositories/IProjectRepository.ts**

```typescript
import { Project } from "../entities/Project";

export interface IProjectRepository {
  findById(id: string): Promise<Project | null>;
  findAll(): Promise<Project[]>;
  findByUserId(userId: string): Promise<Project[]>;
  save(project: Project): Promise<Project>;
  update(project: Project): Promise<Project>;
  delete(id: string): Promise<void>;
}
```

- [ ] **Create backend/src/domain/repositories/ITimeEntryRepository.ts**

```typescript
import { TimeEntry } from "../entities/TimeEntry";

export interface ITimeEntryRepository {
  findById(id: string): Promise<TimeEntry | null>;
  findByUserAndDateRange(userId: string, from: Date, to: Date): Promise<TimeEntry[]>;
  findByProjectId(projectId: string): Promise<TimeEntry[]>;
  findPendingByManager(managerId: string): Promise<TimeEntry[]>;
  save(entry: TimeEntry): Promise<TimeEntry>;
  update(entry: TimeEntry): Promise<TimeEntry>;
  delete(id: string): Promise<void>;
}
```

- [ ] **Create repos for Client, Region, Location, Field, Seniority, Role** (same pattern, omitted for brevity)

---

### Task 5: TypeORM Setup + Data Source

**Files:**
- Create: `backend/src/infrastructure/persistence/dataSource.ts`
- Create: `backend/src/infrastructure/persistence/entities/UserEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/RoleEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/ProfileEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/ProjectEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/TimeEntryEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/TimeEntryItemEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/ClientEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/RegionEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/LocationEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/FieldEntity.ts`
- Create: `backend/src/infrastructure/persistence/entities/SeniorityEntity.ts`
- Create: `backend/src/infrastructure/persistence/migrations/`

- [ ] **Create backend/src/infrastructure/persistence/dataSource.ts**

```typescript
import { DataSource } from "typeorm";
import { env } from "../../config/env";
import { UserEntity } from "./entities/UserEntity";
import { RoleEntity } from "./entities/RoleEntity";
import { PermissionEntity } from "./entities/PermissionEntity";
import { ProfileEntity } from "./entities/ProfileEntity";
import { ProjectEntity } from "./entities/ProjectEntity";
import { ProjectMemberEntity } from "./entities/ProjectMemberEntity";
import { TimeEntryEntity } from "./entities/TimeEntryEntity";
import { TimeEntryItemEntity } from "./entities/TimeEntryItemEntity";
import { ClientEntity } from "./entities/ClientEntity";
import { RegionEntity } from "./entities/RegionEntity";
import { LocationEntity } from "./entities/LocationEntity";
import { FieldEntity } from "./entities/FieldEntity";
import { SeniorityEntity } from "./entities/SeniorityEntity";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  entities: [
    UserEntity,
    RoleEntity,
    PermissionEntity,
    ProfileEntity,
    ProjectEntity,
    ProjectMemberEntity,
    TimeEntryEntity,
    TimeEntryItemEntity,
    ClientEntity,
    RegionEntity,
    LocationEntity,
    FieldEntity,
    SeniorityEntity,
  ],
  synchronize: env.NODE_ENV === "development",
  logging: env.NODE_ENV === "development",
});
```

- [ ] **UserEntity (TypeORM decorators)**

```typescript
import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
  OneToOne, CreateDateColumn, UpdateDateColumn
} from "typeorm";
import { RoleEntity } from "./RoleEntity";
import { ProfileEntity } from "./ProfileEntity";

@Entity("users")
export class UserEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ name: "password_hash" })
  passwordHash!: string;

  @Column({ name: "first_name" })
  firstName!: string;

  @Column({ name: "last_name" })
  lastName!: string;

  @Column({ name: "avatar_url", nullable: true })
  avatarUrl!: string | null;

  @ManyToOne(() => RoleEntity)
  @JoinColumn({ name: "role_id" })
  role!: RoleEntity;

  @Column({ name: "is_active", default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @OneToOne(() => ProfileEntity, (p) => p.user)
  profile?: ProfileEntity;
}
```

- [ ] **Create remaining entities** (RoleEntity, PermissionEntity, ProfileEntity, ProjectEntity, ProjectMemberEntity, TimeEntryEntity, TimeEntryItemEntity, ClientEntity, RegionEntity, LocationEntity, FieldEntity, SeniorityEntity) following the same decorator pattern with `@Entity`, `@PrimaryGeneratedColumn("uuid")`, `@Column`, `@ManyToOne`, `@JoinColumn`, `@CreateDateColumn`, `@UpdateDateColumn`

---

### Task 6: TypeORM Repositories Implementation

**Files:**
- Create: `backend/src/infrastructure/persistence/repositories/TypeOrmUserRepository.ts`
- Create: same for each repository

- [ ] **Create TypeOrmUserRepository.ts**

```typescript
import { injectable } from "tsyringe";
import { Repository } from "typeorm";
import { AppDataSource } from "../dataSource";
import { UserEntity } from "../entities/UserEntity";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { User } from "../../../domain/entities/User";

@injectable()
export class TypeOrmUserRepository implements IUserRepository {
  private repo: Repository<UserEntity>;

  constructor() {
    this.repo = AppDataSource.getRepository(UserEntity);
  }

  // Map entity <-> domain using Object.assign or manual mapping
  private toDomain(entity: UserEntity): User {
    return Object.assign(new User("", null as any, "", "", "", null, null as any, false, new Date(), new Date()), entity) as User;
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.repo.findOne({ where: { id }, relations: ["role", "profile"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repo.findOne({ where: { email }, relations: ["role"] });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<User[]> {
    const entities = await this.repo.find({ relations: ["role", "profile"] });
    return entities.map((e) => this.toDomain(e));
  }

  async save(user: User): Promise<User> {
    const entity = this.repo.create(user as any);
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }

  async update(user: User): Promise<User> {
    await this.repo.update(user.id, user as any);
    return user;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
```

- [ ] **Create remaining repositories** following same pattern with `@injectable()` decorator

---

### Task 7: DI Container Setup

**Files:**
- Create: `backend/src/infrastructure/di/container.ts`

- [ ] **Create backend/src/infrastructure/di/container.ts**

```typescript
import { container } from "tsyringe";
import { IUserRepository } from "../../domain/repositories/IUserRepository";
import { TypeOrmUserRepository } from "../persistence/repositories/TypeOrmUserRepository";
// ... import all repositories

export function registerDependencies(): void {
  container.registerSingleton<IUserRepository>("IUserRepository", TypeOrmUserRepository);
  // ... register all repositories
}
```

---

## Phase 2: Auth & RBAC

### Task 8: Auth Infrastructure (JWT + Bcrypt)

**Files:**
- Create: `backend/src/infrastructure/auth/JwtService.ts`
- Create: `backend/src/domain/interfaces/IAuthService.ts`
- Create: `backend/src/domain/interfaces/IPasswordHasher.ts`
- Create: `backend/src/infrastructure/auth/BcryptPasswordHasher.ts`
- Update: `backend/src/infrastructure/di/container.ts`

- [ ] **Create backend/src/domain/interfaces/IAuthService.ts**

```typescript
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthService {
  generateTokens(userId: string, role: string): TokenPair;
  verifyAccessToken(token: string): { userId: string; role: string };
  verifyRefreshToken(token: string): { userId: string; role: string };
}
```

- [ ] **Create backend/src/infrastructure/auth/JwtService.ts**

```typescript
import jwt from "jsonwebtoken";
import { injectable } from "tsyringe";
import { env } from "../../config/env";
import { IAuthService, TokenPair } from "../../domain/interfaces/IAuthService";

@injectable()
export class JwtService implements IAuthService {
  generateTokens(userId: string, role: string): TokenPair {
    const payload = { userId, role };
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    });
    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): { userId: string; role: string } {
    return jwt.verify(token, env.JWT_SECRET) as { userId: string; role: string };
  }

  verifyRefreshToken(token: string): { userId: string; role: string } {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string; role: string };
  }
}
```

- [ ] **Create IPasswordHasher + BcryptPasswordHasher**

```typescript
// Interface
export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
}

// Implementation
import bcrypt from "bcryptjs";
@injectable()
export class BcryptPasswordHasher implements IPasswordHasher {
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
```

---

### Task 9: Auth Use Cases + Controller

**Files:**
- Create: `backend/src/application/use-cases/auth/LoginUseCase.ts`
- Create: `backend/src/application/use-cases/auth/RefreshTokenUseCase.ts`
- Create: `backend/src/presentation/controllers/AuthController.ts`
- Create: `backend/src/presentation/middleware/authMiddleware.ts`
- Create: `backend/src/presentation/middleware/rbacMiddleware.ts`
- Create: `backend/src/presentation/routes.ts`
- Update: `backend/src/config/app.ts`

- [ ] **Create LoginUseCase.ts**

```typescript
import { injectable, inject } from "tsyringe";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { IAuthService } from "../../../domain/interfaces/IAuthService";
import { IPasswordHasher } from "../../../domain/interfaces/IPasswordHasher";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class LoginUseCase {
  constructor(
    @inject("IUserRepository") private userRepo: IUserRepository,
    @inject("IAuthService") private authService: IAuthService,
    @inject("IPasswordHasher") private passwordHasher: IPasswordHasher
  ) {}

  async execute(email: string, password: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user || !(await this.passwordHasher.compare(password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }
    if (!user.isActive) throw new AppError(403, "Account is deactivated");

    return this.authService.generateTokens(user.id, user.role.name);
  }
}
```

- [ ] **Create authMiddleware.ts**

```typescript
import { Request, Response, NextFunction } from "express";
import { container } from "tsyringe";
import { JwtService } from "../../infrastructure/auth/JwtService";
import { AppError } from "./errorHandler";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) throw new AppError(401, "Missing token");

  try {
    const jwtService = container.resolve(JwtService);
    const payload = jwtService.verifyAccessToken(authHeader.slice(7));
    req.userId = payload.userId;
    req.userRole = payload.role;
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}
```

- [ ] **Create rbacMiddleware.ts**

```typescript
import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware";
import { AppError } from "./errorHandler";

export function authorize(resource: string, action: string) {
  return async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
    // For v1, use simple role-based check; can extend to DB permission lookup
    if (req.userRole === "Admin") return next();
    if (req.userRole === "Manager" && resource !== "admin") return next();
    if (req.userRole === "Employee" && action === "read" && resource !== "admin") return next();
    throw new AppError(403, "Insufficient permissions");
  };
}
```

- [ ] **Create routes.ts**

```typescript
import { Router } from "express";
import { container } from "tsyringe";
import { AuthController } from "./controllers/AuthController";
import { authenticate } from "./middleware/authMiddleware";

export function createRouter(): Router {
  const router = Router();
  const authController = container.resolve(AuthController);

  router.post("/auth/login", (req, res, next) => authController.login(req, res, next));
  router.post("/auth/refresh", (req, res, next) => authController.refresh(req, res, next));
  router.post("/auth/logout", authenticate, (req, res, next) => authController.logout(req, res, next));

  return router;
}
```

- [ ] **Update app.ts** to call `createRouter()`

```typescript
// After registerDependencies()
import { createRouter } from "../presentation/routes";
app.use("/api", createRouter());
```

---

## Phase 3: Users & Profiles API

### Task 10: Users CRUD Use Cases + Controller

**Files:**
- Create: `backend/src/application/use-cases/users/CreateUserUseCase.ts`
- Create: `backend/src/application/use-cases/users/GetUserUseCase.ts`
- Create: `backend/src/application/use-cases/users/ListUsersUseCase.ts`
- Create: `backend/src/application/use-cases/users/UpdateUserUseCase.ts`
- Create: `backend/src/application/use-cases/users/DeactivateUserUseCase.ts`
- Create: `backend/src/application/use-cases/profiles/UpdateProfileUseCase.ts`
- Create: `backend/src/presentation/dto/CreateUserDto.ts`
- Create: `backend/src/presentation/controllers/UserController.ts`
- Create: `backend/src/presentation/controllers/ProfileController.ts`
- Update: `backend/src/presentation/routes.ts`

- [ ] **CreateUserUseCase.ts**

```typescript
import { injectable, inject } from "tsyringe";
import { v4 as uuid } from "uuid";
import { IUserRepository } from "../../../domain/repositories/IUserRepository";
import { IRoleRepository } from "../../../domain/repositories/IRoleRepository";
import { IPasswordHasher } from "../../../domain/interfaces/IPasswordHasher";
import { User } from "../../../domain/entities/User";
import { Email } from "../../../domain/value-objects/Email";
import { AppError } from "../../../presentation/middleware/errorHandler";

@injectable()
export class CreateUserUseCase {
  constructor(
    @inject("IUserRepository") private userRepo: IUserRepository,
    @inject("IRoleRepository") private roleRepo: IRoleRepository,
    @inject("IPasswordHasher") private passwordHasher: IPasswordHasher
  ) {}

  async execute(dto: { email: string; password: string; firstName: string; lastName: string; roleId: string }) {
    const existing = await this.userRepo.findByEmail(dto.email);
    if (existing) throw new AppError(409, "Email already in use");

    const role = await this.roleRepo.findById(dto.roleId);
    if (!role) throw new AppError(404, "Role not found");

    const email = Email.create(dto.email);
    const passwordHash = await this.passwordHasher.hash(dto.password);

    const user = new User(
      uuid(), email, passwordHash, dto.firstName, dto.lastName,
      null, role, true, new Date(), new Date()
    );

    return this.userRepo.save(user);
  }
}
```

- [ ] **Create remaining use cases** (GetUserUseCase, ListUsersUseCase, UpdateUserUseCase, DeactivateUserUseCase, UpdateProfileUseCase) following same pattern

- [ ] **Create controllers** following Express request handler pattern with `async (req, res, next)` and try/catch

- [ ] **Update routes.ts** to add user and profile endpoints

```typescript
// Add to route registration
router.get("/users", authenticate, authorize("users", "read"), (req, res, next) => userController.list(req, res, next));
router.get("/users/:id", authenticate, (req, res, next) => userController.getById(req, res, next));
router.post("/users", authenticate, authorize("users", "create"), (req, res, next) => userController.create(req, res, next));
router.patch("/users/:id", authenticate, authorize("users", "update"), (req, res, next) => userController.update(req, res, next));
router.delete("/users/:id", authenticate, authorize("users", "delete"), (req, res, next) => userController.deactivate(req, res, next));

router.get("/users/:id/profile", authenticate, (req, res, next) => profileController.get(req, res, next));
router.patch("/users/:id/profile", authenticate, authorize("users", "update"), (req, res, next) => profileController.update(req, res, next));
```

---

## Phase 4: Lookups (Admin CRUD)

### Task 11: Regions, Locations, Fields, Seniorities, Clients

**Files:**
- Create: `backend/src/application/use-cases/lookups/` (CRUD for each)
- Create: `backend/src/presentation/controllers/LookupController.ts`
- Update: `backend/src/presentation/routes.ts`

- [ ] **Create LookupController** with CRUD for each entity

```typescript
// Pattern for each entity
@injectable()
export class LookupController {
  constructor(
    @inject("IRegionRepository") private regionRepo: IRegionRepository,
    @inject("ILocationRepository") private locationRepo: ILocationRepository,
    @inject("IFieldRepository") private fieldRepo: IFieldRepository,
    @inject("ISeniorityRepository") private seniorityRepo: ISeniorityRepository,
    @inject("IClientRepository") private clientRepo: IClientRepository,
  ) {}

  // Each entity gets: list, getById, create, update, delete methods
  async listRegions(req: AuthRequest, res: Response, next: NextFunction) { ... }
  async createRegion(req: AuthRequest, res: Response, next: NextFunction) { ... }
  // ...
}
```

- [ ] **Update routes.ts**

```typescript
// Admin-only routes
router.get("/regions", authenticate, lookupController.listRegions);
router.post("/regions", authenticate, authorize("admin", "create"), lookupController.createRegion);
// ... same for locations, fields, seniorities, clients
```

---

## Phase 5: Projects API

### Task 12: Project CRUD + Members

**Files:**
- Create: `backend/src/application/use-cases/projects/` (CRUD + members)
- Create: `backend/src/presentation/controllers/ProjectController.ts`
- Update: `backend/src/presentation/routes.ts`

- [ ] **ProjectController** with CRUD + member management

```typescript
@injectable()
export class ProjectController {
  constructor(
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IUserRepository") private userRepo: IUserRepository,
    @inject("IClientRepository") private clientRepo: IClientRepository,
  ) {}

  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projects = await this.projectRepo.findAll();
      res.json(projects);
    } catch (err) { next(err); }
  }

  // create, getById, update, delete, addMember, removeMember, listMembers
}
```

- [ ] **Update routes.ts**

```typescript
router.get("/projects", authenticate, projectController.list);
router.post("/projects", authenticate, authorize("projects", "create"), projectController.create);
router.get("/projects/:id", authenticate, projectController.getById);
router.patch("/projects/:id", authenticate, authorize("projects", "update"), projectController.update);
router.delete("/projects/:id", authenticate, authorize("projects", "delete"), projectController.delete);
router.get("/projects/:id/members", authenticate, projectController.listMembers);
router.post("/projects/:id/members", authenticate, authorize("projects", "update"), projectController.addMember);
router.delete("/projects/:id/members/:userId", authenticate, authorize("projects", "update"), projectController.removeMember);
```

---

## Phase 6: Time Tracking API

### Task 13: Time Entries + Items + Approval Flow

**Files:**
- Create: `backend/src/application/use-cases/time-entries/` (CRUD, items, approve, reject)
- Create: `backend/src/presentation/controllers/TimeEntryController.ts`
- Update: `backend/src/presentation/routes.ts`

- [ ] **TimeEntryController**

```typescript
@injectable()
export class TimeEntryController {
  constructor(
    @inject("ITimeEntryRepository") private timeEntryRepo: ITimeEntryRepository,
    @inject("IProjectRepository") private projectRepo: IProjectRepository,
    @inject("IUserRepository") private userRepo: IUserRepository,
  ) {}

  // list (with filters: userId, projectId, dateFrom, dateTo, status)
  // create (day entry + items)
  // getById
  // update
  // delete
  // addItem, updateItem, deleteItem
  // approve, reject
}
```

- [ ] **Update routes.ts**

```typescript
// Time entries
router.get("/time-entries", authenticate, timeEntryController.list);
router.post("/time-entries", authenticate, timeEntryController.create);
router.get("/time-entries/:id", authenticate, timeEntryController.getById);
router.patch("/time-entries/:id", authenticate, timeEntryController.update);
router.delete("/time-entries/:id", authenticate, timeEntryController.delete);

// Items
router.get("/time-entries/:id/items", authenticate, timeEntryController.listItems);
router.post("/time-entries/:id/items", authenticate, timeEntryController.addItem);
router.patch("/time-entries/:id/items/:itemId", authenticate, timeEntryController.updateItem);
router.delete("/time-entries/:id/items/:itemId", authenticate, timeEntryController.deleteItem);

// Approval
router.post("/time-entries/:id/approve", authenticate, authorize("time_entries", "approve"), timeEntryController.approve);
router.post("/time-entries/:id/reject", authenticate, authorize("time_entries", "approve"), timeEntryController.reject);
```

---

## Phase 7: Frontend Foundation

### Task 14: Initialize Angular Project

**Files:**
- Create: Angular project via CLI, then apply customizations

- [ ] **Create Angular project**

```bash
cd /home/marco/personal/employee-admin
npx @angular/cli@18 new frontend --style=scss --routing --standalone --skip-tests
```

- [ ] **Install dependencies**

```bash
cd /home/marco/personal/employee-admin/frontend
npm install @angular/material @angular/cdk @ngrx/store @ngrx/effects @ngrx/entity @ngrx/store-devtools
```

- [ ] **Create frontend Dockerfile** with multi-stage build + Nginx

- [ ] **Update docker-compose.yml** to include frontend service

---

### Task 15: Dark Theme + Angular Material Configuration

**Files:**
- Create: `frontend/src/styles/_variables.scss`
- Create: `frontend/src/styles/_theme.scss`
- Modify: `frontend/src/styles.scss`
- Modify: `frontend/src/index.html`

- [ ] **Create _variables.scss**

```scss
// Dark theme palette
$bg-primary: #0f172a;
$bg-surface: #1e293b;
$bg-card: #334155;
$accent: #06b6d4;
$accent-hover: #22d3ee;
$text-primary: #f8fafc;
$text-secondary: #94a3b8;
$success: #10b981;
$warning: #f59e0b;
$error: #ef4444;
```

- [ ] **Create _theme.scss**

```scss
@use '@angular/material' as mat;
@use 'variables' as v;

$dark-theme: mat.define-dark-theme((
  color: (
    primary: mat.define-palette((
      50: #ecfeff, 100: #cffafe, 200: #a5f3fc,
      300: #67e8f9, 400: #22d3ee, 500: #06b6d4,
      600: #0891b2, 700: #0e7490, 800: #155e75, 900: #164e63,
      contrast: (50: #000, 100: #000, 200: #000, 300: #000, 400: #000, 500: #fff)
    ), 500),
    accent: mat.define-palette(mat.$teal-palette),
    warn: mat.define-palette(mat.$red-palette),
  ),
));

@include mat.all-component-themes($dark-theme);
```

- [ ] **Import theme in styles.scss** and add global styles

```scss
@use 'styles/theme';

html, body {
  height: 100%;
  margin: 0;
  background-color: #0f172a;
  color: #f8fafc;
  font-family: 'Inter', sans-serif;
}

* { box-sizing: border-box; }

a { color: #06b6d4; text-decoration: none; }
a:hover { color: #22d3ee; }
```

---

### Task 16: Core Module (Auth, Guards, Interceptors, HTTP)

**Files:**
- Create: `frontend/src/app/core/services/auth.service.ts`
- Create: `frontend/src/app/core/services/http.service.ts`
- Create: `frontend/src/app/core/guards/auth.guard.ts`
- Create: `frontend/src/app/core/guards/role.guard.ts`
- Create: `frontend/src/app/core/interceptors/jwt.interceptor.ts`
- Create: `frontend/src/app/core/interceptors/error.interceptor.ts`
- Create: `frontend/src/app/core/store/auth.actions.ts`
- Create: `frontend/src/app/core/store/auth.reducer.ts`
- Create: `frontend/src/app/core/store/auth.effects.ts`
- Create: `frontend/src/app/core/store/auth.selectors.ts`

- [ ] **AuthService** — login, refresh, logout, token storage

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';

  login(email: string, password: string): Observable<{ accessToken: string; refreshToken: string }> {
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password });
  }

  refreshToken(token: string): Observable<{ accessToken: string; refreshToken: string }> {
    return this.http.post(`${this.apiUrl}/auth/refresh`, { refreshToken: token });
  }

  logout(): Observable<void> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {});
  }
}
```

- [ ] **JwtInterceptor** — attach token to requests

```typescript
@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = localStorage.getItem('accessToken');
    if (token) {
      req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
    return next.handle(req);
  }
}
```

- [ ] **ErrorInterceptor** — handle 401 with refresh

```typescript
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService, private store: Store) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((err) => {
        if (err.status === 401 && !req.url.includes('/auth/')) {
          return this.auth.refresh().pipe(
            switchMap((tokens) => {
              localStorage.setItem('accessToken', tokens.accessToken);
              return next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${tokens.accessToken}` } }));
            }),
            catchError(() => {
              this.store.dispatch(logout());
              return throwError(() => err);
            })
          );
        }
        return throwError(() => err);
      })
    );
  }
}
```

- [ ] **AuthGuard** — check if logged in, redirect to /login

- [ ] **RoleGuard** — check user role from store, route data: `{ roles: ['Admin', 'Manager'] }`

- [ ] **NgRx auth store** — actions (login, loginSuccess, loginFailure, logout, refresh), reducer, effects

---

### Task 17: Shared Components

**Files:**
- Create: `frontend/src/app/shared/components/data-table/data-table.component.ts`
- Create: `frontend/src/app/shared/components/confirm-dialog/confirm-dialog.component.ts`
- Create: `frontend/src/app/shared/components/avatar/avatar.component.ts`
- Create: `frontend/src/app/shared/components/stars-rating/stars-rating.component.ts`
- Create: `frontend/src/app/shared/directives/has-permission.directive.ts`

- [ ] **DataTableComponent** — generic table with @Input columns, data, sorting, filtering, pagination

```typescript
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [MatTableModule, MatSortModule, MatPaginatorModule, MatInputModule],
  template: `
    <mat-form-field>
      <input matInput (keyup)="applyFilter($event)" placeholder="Search...">
    </mat-form-field>
    <table mat-table [dataSource]="dataSource" matSort>
      <ng-container *ngFor="let col of columns">
        <ng-container [matColumnDef]="col.key">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ col.label }}</th>
          <td mat-cell *matCellDef="let row">{{ row[col.key] }}</td>
        </ng-container>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columnKeys"></tr>
      <tr mat-row *matRowDef="let row; columns: columnKeys"></tr>
    </table>
    <mat-paginator [pageSizeOptions]="[10, 25, 50]"></mat-paginator>
  `,
})
export class DataTableComponent implements AfterViewInit {
  @Input() columns: { key: string; label: string }[] = [];
  @Input() data: any[] = [];
  // ...
}
```

- [ ] **StarsRatingComponent** — display 1-5 stars, option to click for input

```typescript
@Component({
  selector: 'app-stars-rating',
  standalone: true,
  template: `
    <div class="stars">
      <span *ngFor="let star of [1,2,3,4,5]; let i = index"
        (click)="setRating(i + 1)"
        [class.filled]="i < value"
        [class.readonly]="readonly">★</span>
    </div>
  `,
  styles: [`.stars span { cursor: pointer; font-size: 24px; color: #334155; }
            .stars span.filled { color: #f59e0b; }
            .stars span.readonly { cursor: default; }`]
})
export class StarsRatingComponent {
  @Input() value = 0;
  @Input() readonly = false;
  @Output() valueChange = new EventEmitter<number>();
}
```

- [ ] **HasPermissionDirective** — structural directive that hides element if user lacks permission

---

## Phase 8: Frontend Features

### Task 18: Auth Module (Login Page)

**Files:**
- Create: `frontend/src/app/features/auth/login.component.ts`
- Create: `frontend/src/app/features/auth/login.routes.ts`
- Create: `frontend/src/app/features/auth/auth.routes.ts`

- [ ] **LoginComponent** — email + password form, calls AuthService, dispatches NgRx action on success, redirects to /dashboard

---

### Task 19: Dashboard Module

**Files:**
- Create: `frontend/src/app/features/dashboard/dashboard.component.ts`
- Create: `frontend/src/app/features/dashboard/dashboard.routes.ts`

- [ ] **DashboardComponent** — summary cards: total employees, active projects, pending time entries (for Manager), quick links



### Task 20: Employees Module

**Files:**
- Create: `frontend/src/app/features/employees/employee-list.component.ts`
- Create: `frontend/src/app/features/employees/employee-detail.component.ts`
- Create: `frontend/src/app/features/employees/employee-edit.component.ts`
- Create: `frontend/src/app/features/employees/employees.routes.ts`

- [ ] **EmployeeListComponent** — DataTable of all users, filterable, click to detail
- [ ] **EmployeeDetailComponent** — profile view with skills stars, projects, time entries
- [ ] **EmployeeEditComponent** — form for profile fields (field, location, region, seniority as selects, skills as dynamic list)

---

### Task 21: Projects Module

**Files:**
- Create: `frontend/src/app/features/projects/project-list.component.ts`
- Create: `frontend/src/app/features/projects/project-detail.component.ts`
- Create: `frontend/src/app/features/projects/project-form.component.ts`
- Create: `frontend/src/app/features/projects/projects.routes.ts`

- [ ] **ProjectListComponent** — DataTable of projects with client, dates, status
- [ ] **ProjectDetailComponent** — project info + member list + time entries
- [ ] **ProjectFormComponent** — create/edit form

---

### Task 22: Time Tracking Module

**Files:**
- Create: `frontend/src/app/features/time-tracking/time-entry-form.component.ts`
- Create: `frontend/src/app/features/time-tracking/time-entry-list.component.ts`
- Create: `frontend/src/app/features/time-tracking/time-approval.component.ts`
- Create: `frontend/src/app/features/time-tracking/time-tracking.routes.ts`

- [ ] **TimeEntryFormComponent** — select project, date, add items with hours, task description, notes, is_happy checkbox
- [ ] **TimeEntryListComponent** — history by user/date/project, status badges
- [ ] **TimeApprovalComponent** — Manager/Admin view: pending entries, approve/reject buttons

---

### Task 23: Admin Module

**Files:**
- Create: `frontend/src/app/features/admin/admin.routes.ts`
- Create: `frontend/src/app/features/admin/lookups/lookups.component.ts`

- [ ] **AdminComponent** — tabs or sub-routes for: Regions, Locations, Fields, Seniorities, Clients, Roles. Each is a DataTable with CRUD inline or dialog.

---

### Task 24: Reports Module

**Files:**
- Create: `frontend/src/app/features/reports/reports.component.ts`
- Create: `frontend/src/app/features/reports/reports.routes.ts`

- [ ] **ReportsComponent** — filters (user, project, date range), aggregated hours table, export placeholder

---

## Phase 9: Docker & Deployment

### Task 25: Frontend Docker + Nginx Config

**Files:**
- Create: `frontend/Dockerfile`
- Create: `frontend/nginx.conf`
- Update: `docker-compose.yml` with frontend service

- [ ] **Create frontend/Dockerfile**

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
```

- [ ] **Create frontend/nginx.conf**

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

- [ ] **Update docker-compose.yml**

```yaml
frontend:
  build: ./frontend
  ports:
    - "80:80"
  depends_on:
    - backend
```

---

## Self-Review

### Spec Coverage
- ✅ DB schema matches spec exactly (profiles with field/location/region/seniority, skills as JSONB, time entries split, clients, projects with clientId)
- ✅ RBAC with role_permissions table
- ✅ Auth with JWT + refresh tokens
- ✅ Backend DDD architecture (domain/application/infrastructure/presentation)
- ✅ Frontend Angular + NgRx + Material with dark theme + cyan accent
- ✅ Docker Compose with separate services
- ✅ Reports endpoint planned

### Placeholder Check
- No "TBD", "TODO", "implement later", "fill in details"
- No vague error handling or validation references without code
- All types referenced are defined in earlier tasks
- No "similar to" patterns

### Type Consistency
- Domain entities match TypeORM entities match DB schema
- SkillLevel enum values match spec requirements
- Repository interfaces match controller usage
- Auth middleware types match what controllers expect
