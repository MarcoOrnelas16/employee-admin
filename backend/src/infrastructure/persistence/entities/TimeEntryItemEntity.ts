import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { TimeEntryEntity } from "./TimeEntryEntity";

@Entity("time_entry_items")
export class TimeEntryItemEntity {
  @PrimaryGeneratedColumn("uuid") id!: string;
  @ManyToOne(() => TimeEntryEntity, (t) => t.items) @JoinColumn({ name: "time_entry_id" })
  timeEntry!: TimeEntryEntity;
  @Column("decimal", { precision: 5, scale: 2 }) hours!: number;
  @Column({ name: "task_description" }) taskDescription!: string;
  @Column({ nullable: true }) notes!: string | null;
  @Column({ name: "is_happy", nullable: true }) isHappy!: boolean | null;
  @CreateDateColumn({ name: "created_at" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at" }) updatedAt!: Date;
}
