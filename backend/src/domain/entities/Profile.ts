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

  addSkill(skill: Skill): void {
    const existing = this.skills.findIndex((s) => s.name === skill.name);
    if (existing >= 0) {
      this.skills[existing] = skill;
    } else {
      this.skills.push(skill);
    }
    this.updatedAt = new Date();
  }

  removeSkill(name: string): void {
    this.skills = this.skills.filter((s) => s.name !== name);
    this.updatedAt = new Date();
  }
}
