import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { ClientEntity } from "./ClientEntity";
import { ProjectMemberEntity } from "./ProjectMemberEntity";

@Entity("projects")
export class ProjectEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @ManyToOne(() => ClientEntity, { eager: true }) @JoinColumn({ name: "client_id" })
  client!: ClientEntity;
  @Column() name!: string;
  @Column({ nullable: true }) description!: string | null;
  @Column({ name: "start_date", nullable: true, type: "date" }) startDate!: Date | null;
  @Column({ name: "end_date", nullable: true, type: "date" }) endDate!: Date | null;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
  @OneToMany(() => ProjectMemberEntity, (m) => m.project, { cascade: true })
  members!: ProjectMemberEntity[];
}
