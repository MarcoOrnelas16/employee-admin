export enum SkillLevel {
  BASIC = "basic",
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  EXPERT = "expert",
}

export const SKILL_LEVEL_ORDER: Record<SkillLevel, number> = {
  [SkillLevel.BASIC]: 1,
  [SkillLevel.BEGINNER]: 2,
  [SkillLevel.INTERMEDIATE]: 3,
  [SkillLevel.ADVANCED]: 4,
  [SkillLevel.EXPERT]: 5,
};

export class Skill {
  constructor(
    public readonly name: string,
    public readonly level: SkillLevel
  ) {
    if (!name.trim()) throw new Error("Skill name cannot be empty");
  }

  get stars(): number {
    return SKILL_LEVEL_ORDER[this.level];
  }
}
