import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';
import { StarsRatingComponent } from '../../shared/components/stars-rating/stars-rating.component';
import { SkillStarsPipe } from '../../shared/pipes/skill-stars.pipe';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatCardModule, MatChipsModule,
    MatIconModule, MatButtonModule, AvatarComponent, StarsRatingComponent, SkillStarsPipe,
  ],
  template: `
    <div class="page" *ngIf="user">
      <button routerLink="/employees" class="back-btn">
        <mat-icon>arrow_back</mat-icon> Volver
      </button>

      <mat-card class="profile-card">
        <div class="profile-header">
          <app-avatar [firstName]="user.firstName" [lastName]="user.lastName" [size]="72"></app-avatar>
          <div>
            <h1>{{ user.firstName }} {{ user.lastName }}</h1>
            <p class="text-secondary">{{ user.email }}</p>
            <span class="role-tag">{{ user.role?.name }}</span>
          </div>
        </div>
      </mat-card>

      <div class="details-grid" *ngIf="user.profile">
        <mat-card class="detail-card">
          <h3>Información</h3>
          <div class="detail-row"><span>Posición</span><span>{{ user.profile.position || '-' }}</span></div>
          <div class="detail-row"><span>Descripción</span><span>{{ user.profile.description || '-' }}</span></div>
        </mat-card>

        <mat-card class="detail-card">
          <h3>Habilidades</h3>
          <div *ngIf="user.profile.skills?.length; else noSkills">
            <div *ngFor="let skill of user.profile.skills" class="skill-row">
              <span>{{ skill.name }}</span>
              <app-stars-rating [value]="skill | skillStars" [readonly]="true"></app-stars-rating>
            </div>
          </div>
          <ng-template #noSkills><p class="text-secondary">Sin habilidades registradas</p></ng-template>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 800px; margin: 0 auto; }
    .back-btn { display: flex; align-items: center; gap: 4px; color: #06b6d4;
      background: none; border: none; cursor: pointer; font-size: 14px; margin-bottom: 16px; }
    .profile-card { background: #1e293b; padding: 24px; margin-bottom: 16px; }
    .profile-header { display: flex; align-items: center; gap: 20px; }
    .profile-header h1 { color: #f8fafc; margin: 0; font-size: 24px; }
    .text-secondary { color: #94a3b8; margin: 4px 0; font-size: 14px; }
    .role-tag { background: #06b6d4; color: #fff; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; }
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .detail-card { background: #1e293b; padding: 20px; }
    .detail-card h3 { color: #f8fafc; margin: 0 0 16px; font-size: 16px; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #334155; }
    .detail-row span:first-child { color: #94a3b8; }
    .detail-row span:last-child { color: #f8fafc; }
    .skill-row { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; }
  `]
})
export class EmployeeDetailComponent implements OnInit {
  user: any = null;

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get(`http://localhost:3000/api/users/${id}`).subscribe({
      next: (data) => this.user = data,
    });
  }
}
