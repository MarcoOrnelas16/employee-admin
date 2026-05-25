import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatChipsModule, AvatarComponent],
  template: `
    <div class="page" *ngIf="project">
      <button routerLink="/projects" class="back-btn">
        <mat-icon>arrow_back</mat-icon> Volver
      </button>

      <mat-card class="project-header">
        <div>
          <h1>{{ project.name }}</h1>
          <p class="text-secondary">{{ project.description }}</p>
          <div class="meta-row">
            <span><mat-icon>business</mat-icon> {{ project.client?.name }}</span>
            <span><mat-icon>calendar_today</mat-icon> {{ project.startDate | date }} - {{ project.endDate | date }}</span>
          </div>
        </div>
      </mat-card>

      <mat-card class="members-card">
        <h3>Miembros ({{ project.members?.length || 0 }})</h3>
        <div *ngIf="project.members?.length">
          <div *ngFor="let m of project.members" class="member-row">
            <app-avatar [firstName]="m.user.firstName" [lastName]="m.user.lastName" [size]="36"></app-avatar>
            <div class="member-info">
              <span class="member-name">{{ m.user.firstName }} {{ m.user.lastName }}</span>
              <span class="member-role">{{ m.roleInProject || 'Miembro' }}</span>
            </div>
          </div>
        </div>
        <p *ngIf="!project.members?.length" class="text-secondary">Sin miembros asignados</p>
      </mat-card>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 800px; margin: 0 auto; }
    .back-btn { display: flex; align-items: center; gap: 4px; color: #06b6d4;
      background: none; border: none; cursor: pointer; font-size: 14px; margin-bottom: 16px; }
    .project-header { background: #1e293b; padding: 24px; margin-bottom: 16px; }
    .project-header h1 { color: #f8fafc; margin: 0 0 8px; font-size: 24px; }
    .text-secondary { color: #94a3b8; margin: 0 0 12px; }
    .meta-row { display: flex; gap: 20px; font-size: 13px; color: #64748b; }
    .meta-row span { display: flex; align-items: center; gap: 6px; }
    .meta-row mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .members-card { background: #1e293b; padding: 20px; }
    .members-card h3 { color: #f8fafc; margin: 0 0 16px; font-size: 16px; }
    .member-row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid #334155; }
    .member-info { display: flex; flex-direction: column; }
    .member-name { color: #f8fafc; font-size: 14px; }
    .member-role { color: #94a3b8; font-size: 12px; }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project: any = null;

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.http.get(`http://localhost:3000/api/projects/${id}`).subscribe({
      next: (data) => this.project = data,
    });
  }
}
