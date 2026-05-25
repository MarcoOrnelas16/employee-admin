import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { RegionEntity } from "./RegionEntity";

@Entity("locations")
export class LocationEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @Column() name!: string;
  @ManyToOne(() => RegionEntity) @JoinColumn({ name: "region_id" })
  region!: RegionEntity;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
}
