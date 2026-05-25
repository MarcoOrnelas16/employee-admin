import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { PermissionEntity } from "./PermissionEntity";

@Entity("roles")
export class RoleEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column({ unique: true }) name!: string;
  @Column({ nullable: true }) description!: string | null;
  @ManyToMany(() => PermissionEntity)
  @JoinTable({ name: "role_permissions", joinColumn: { name: "role_id" }, inverseJoinColumn: { name: "permission_id" } })
  permissions!: PermissionEntity[];
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
}
