import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("permissions")
export class PermissionEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() resource!: string;
  @Column() action!: string;
  @Column({ nullable: true }) description!: string | null;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
}
