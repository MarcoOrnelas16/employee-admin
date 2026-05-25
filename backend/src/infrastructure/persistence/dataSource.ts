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
    UserEntity, RoleEntity, PermissionEntity, ProfileEntity,
    ProjectEntity, ProjectMemberEntity,
    TimeEntryEntity, TimeEntryItemEntity,
    ClientEntity, RegionEntity, LocationEntity,
    FieldEntity, SeniorityEntity,
  ],
  synchronize: env.NODE_ENV === "development",
  logging: env.NODE_ENV === "development",
});
