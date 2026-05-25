import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="page">
      <header class="page-header">
        <h1>Proyectos</h1>
        <p class="subtitle">{{ projects.length }} proyectos</p>
      </header>

      <div class="project-grid">
        <a *ngFor="let p of projects" [routerLink]="['/projects', p.id]" class="project-card">
          <div class="project-top">
            <h3>{{ p.name }}</h3>
            <span class="status-badge">{{ p.status || 'active' }}</span>
          </div>
          <p class="project-desc">{{ p.description || 'Sin descripción' }}</p>
          <div class="project-meta">
            <span><mat-icon>business</mat-icon> {{ p.client?.name || 'Sin cliente' }}</span>
            <span><mat-icon>calendar_today</mat-icon> {{ p.startDate ? (p.startDate | date) : '-' }}</span>
          </div>
        </a>
      </div>

      <div *ngIf="projects.length === 0" class="empty">
        <mat-icon>folder_open</mat-icon>
        <p>No hay proyectos</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1000px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { color: #f8fafc; font-size: 28px; margin: 0 0 4px; }
    .subtitle { color: #94a3b8; margin: 0; font-size: 14px; }
    .project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; }
    .project-card {
      background: #1e293b; border-radius: 8px; padding: 20px; cursor: pointer;
      text-decoration: none; transition: background 0.2s;
    }
    .project-card:hover { background: #334155; }
    .project-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .project-top h3 { color: #f8fafc; margin: 0; font-size: 16px; }
    .status-badge { background: #10b981; color: #fff; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }
    .project-desc { color: #94a3b8; font-size: 13px; margin: 0 0 12px; }
    .project-meta { display: flex; gap: 16px; font-size: 12px; color: #64748b; }
    .project-meta span { display: flex; align-items: center; gap: 4px; }
    .project-meta mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .empty { text-align: center; padding: 64px; color: #64748b; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `]
})
export class ProjectListComponent implements OnInit {
  projects: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/projects').subscribe({
      next: (data) => this.projects = data,
    });
  }
}
