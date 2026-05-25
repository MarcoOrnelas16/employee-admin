import {
  Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn,
  ManyToOne, CreateDateColumn, UpdateDateColumn
} from "typeorm";
import { UserEntity } from "./UserEntity";
import { FieldEntity } from "./FieldEntity";
import { LocationEntity } from "./LocationEntity";
import { RegionEntity } from "./RegionEntity";
import { SeniorityEntity } from "./SeniorityEntity";

@Entity("profiles")
export class ProfileEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @OneToOne(() => UserEntity)
  @JoinColumn({ name: "user_id" })
  user!: UserEntity;
  @Column({ nullable: true }) description!: string | null;
  @Column({ nullable: true }) position!: string | null;
  @ManyToOne(() => FieldEntity) @JoinColumn({ name: "field_id" }) field!: FieldEntity | null;
  @ManyToOne(() => LocationEntity) @JoinColumn({ name: "location_id" }) location!: LocationEntity | null;
  @ManyToOne(() => RegionEntity) @JoinColumn({ name: "region_id" }) region!: RegionEntity | null;
  @ManyToOne(() => SeniorityEntity) @JoinColumn({ name: "seniority_id" }) seniority!: SeniorityEntity | null;
  @Column("jsonb", { default: [] }) skills!: { name: string; level: string }[];
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
}
