import { Skill } from "../value-objects/Skill";
import { Field } from "./Field";
import { Location } from "./Location";
import { Region } from "./Region";
import { Seniority } from "./Seniority";

export class Profile {
  private _skills: Skill[];

  constructor(
    public readonly id: string,
    public readonly userId: string,
    public description: string | null,
    public position: string | null,
    public field: Field | null,
    public location: Location | null,
    public region: Region | null,
    public seniority: Seniority | null,
    skills: Skill[],
    public readonly createdAt: Date,
    public updatedAt: Date
  ) {
    this._skills = [...skills];
  }

  get skills(): readonly Skill[] {
    return this._skills;
  }

  addSkill(skill: Skill): void {
    const existing = this._skills.findIndex((s) => s.name === skill.name);
    if (existing >= 0) {
      this._skills[existing] = skill;
    } else {
      this._skills.push(skill);
    }
    this.updatedAt = new Date();
  }

  removeSkill(name: string): void {
    this._skills = this._skills.filter((s) => s.name !== name);
    this.updatedAt = new Date();
  }
}
