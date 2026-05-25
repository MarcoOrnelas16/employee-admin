import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectUserRole } from '../../core/store/auth.selectors';
import { logout } from '../../core/store/auth.actions';
import { HasRoleDirective } from '../../shared/directives/has-permission.directive';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatTooltipModule,
    HasRoleDirective,
  ],
  template: `
    <div class="dashboard">
      <header class="header">
        <h1>Dashboard</h1>
        <div class="header-right">
          <span class="role-badge">{{ role$ | async }}</span>
          <button mat-icon-button (click)="onLogout()" matTooltip="Cerrar sesión">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </header>

      <div class="stats">
        <mat-card class="stat-card">
          <mat-icon>people</mat-icon>
          <div>
            <p class="stat-value">{{ stats.users }}</p>
            <p class="stat-label">Empleados</p>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon>folder</mat-icon>
          <div>
            <p class="stat-value">{{ stats.projects }}</p>
            <p class="stat-label">Proyectos</p>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon>schedule</mat-icon>
          <div>
            <p class="stat-value">{{ stats.pending }}</p>
            <p class="stat-label">Horas Pendientes</p>
          </div>
        </mat-card>
      </div>

      <div class="quick-links">
        <h2>Acceso Rápido</h2>
        <div class="links-grid">
          <a routerLink="/employees" class="link-card">
            <mat-icon>people</mat-icon>
            <span>Empleados</span>
          </a>
          <a routerLink="/projects" class="link-card">
            <mat-icon>folder</mat-icon>
            <span>Proyectos</span>
          </a>
          <a routerLink="/time-tracking" class="link-card">
            <mat-icon>schedule</mat-icon>
            <span>Horas</span>
          </a>
          <a *appHasRole="['Admin']" routerLink="/admin" class="link-card">
            <mat-icon>settings</mat-icon>
            <span>Admin</span>
          </a>
          <a routerLink="/reports" class="link-card">
            <mat-icon>assessment</mat-icon>
            <span>Reportes</span>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
    .header h1 { color: #f8fafc; font-size: 28px; margin: 0; }
    .header-right { display: flex; align-items: center; gap: 12px; }
    .role-badge {
      background: #06b6d4; color: #fff; padding: 4px 12px;
      border-radius: 12px; font-size: 12px; font-weight: 600;
    }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
    .stat-card {
      background: #1e293b; padding: 20px; display: flex; align-items: center; gap: 16px;
    }
    .stat-card mat-icon { font-size: 36px; width: 36px; height: 36px; color: #06b6d4; }
    .stat-value { color: #f8fafc; font-size: 28px; font-weight: 700; margin: 0; }
    .stat-label { color: #94a3b8; font-size: 14px; margin: 0; }
    .quick-links h2 { color: #f8fafc; font-size: 20px; margin-bottom: 16px; }
    .links-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .link-card {
      background: #1e293b; border-radius: 8px; padding: 20px; display: flex;
      align-items: center; gap: 12px; cursor: pointer; transition: background 0.2s;
      color: #f8fafc; text-decoration: none;
    }
    .link-card:hover { background: #334155; }
    .link-card mat-icon { color: #06b6d4; }
  `]
})
export class DashboardComponent implements OnInit {
  role$: Observable<string | null>;
  stats = { users: 0, projects: 0, pending: 0 };

  constructor(private store: Store, private http: HttpClient) {
    this.role$ = this.store.select(selectUserRole);
  }

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/users').subscribe({
      next: (users) => this.stats.users = users.length,
    });
    this.http.get<any[]>('http://localhost:3000/api/projects').subscribe({
      next: (projects) => this.stats.projects = projects.length,
    });
    this.http.get<any[]>('http://localhost:3000/api/time-entries?status=pending').subscribe({
      next: (entries) => this.stats.pending = entries.length,
    });
  }

  onLogout(): void {
    this.store.dispatch(logout());
  }
}
