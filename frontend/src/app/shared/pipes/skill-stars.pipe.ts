import { Pipe, PipeTransform } from '@angular/core';

const SKILL_MAP: Record<string, number> = {
  basic: 1,
  beginner: 2,
  intermediate: 3,
  advanced: 4,
  expert: 5,
};

@Pipe({ name: 'skillStars', standalone: true })
export class SkillStarsPipe implements PipeTransform {
  transform(skill: { level: string }): number {
    return SKILL_MAP[skill?.level] || 0;
  }
}
