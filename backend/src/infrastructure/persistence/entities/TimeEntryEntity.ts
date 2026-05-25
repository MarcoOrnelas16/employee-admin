import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./UserEntity";
import { ProjectEntity } from "./ProjectEntity";
import { TimeEntryItemEntity } from "./TimeEntryItemEntity";

@Entity("time_entries")
export class TimeEntryEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @ManyToOne(() => UserEntity, { eager: true }) @JoinColumn({ name: "user_id" })
  user!: UserEntity;
  @ManyToOne(() => ProjectEntity, { eager: true }) @JoinColumn({ name: "project_id" })
  project!: ProjectEntity;
  @Column({ type: "date" }) date!: Date;
  @Column({ default: "pending" }) status!: string;
  @ManyToOne(() => UserEntity) @JoinColumn({ name: "approved_by" })
  approvedBy!: UserEntity | null;
  @Column({ name: "approved_at", nullable: true, type: "timestamptz" })
  approvedAt!: Date | null;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
  @OneToMany(() => TimeEntryItemEntity, (i) => i.timeEntry, { cascade: true })
  items!: TimeEntryItemEntity[];
}
