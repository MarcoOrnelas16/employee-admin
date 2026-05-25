import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { ProjectEntity } from "./ProjectEntity";
import { UserEntity } from "./UserEntity";

@Entity("project_members")
export class ProjectMemberEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @ManyToOne(() => ProjectEntity, (p) => p.members) @JoinColumn({ name: "project_id" })
  project!: ProjectEntity;
  @ManyToOne(() => UserEntity, { eager: true }) @JoinColumn({ name: "user_id" })
  user!: UserEntity;
  @Column({ name: "role_in_project", nullable: true }) roleInProject!: string | null;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
}
