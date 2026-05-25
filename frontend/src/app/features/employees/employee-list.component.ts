import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AvatarComponent } from '../../shared/components/avatar/avatar.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, AvatarComponent],
  template: `
    <div class="page">
      <header class="page-header">
        <h1>Empleados</h1>
        <p class="subtitle">{{ employees.length }} empleados registrados</p>
      </header>

      <div class="employee-grid">
        <a *ngFor="let emp of employees" [routerLink]="['/employees', emp.id]" class="employee-card">
          <app-avatar [firstName]="emp.firstName" [lastName]="emp.lastName" [size]="48"></app-avatar>
          <div class="emp-info">
            <p class="emp-name">{{ emp.firstName }} {{ emp.lastName }}</p>
            <p class="emp-email">{{ emp.email }}</p>
            <span class="role-tag">{{ emp.role?.name }}</span>
          </div>
          <mat-icon class="arrow">chevron_right</mat-icon>
        </a>
      </div>

      <div *ngIf="employees.length === 0" class="empty">
        <mat-icon>people_outline</mat-icon>
        <p>No hay empleados registrados</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 900px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { color: #f8fafc; font-size: 28px; margin: 0 0 4px; }
    .subtitle { color: #94a3b8; margin: 0; font-size: 14px; }
    .employee-grid { display: flex; flex-direction: column; gap: 8px; }
    .employee-card {
      display: flex; align-items: center; gap: 16px; padding: 16px;
      background: #1e293b; border-radius: 8px; cursor: pointer;
      text-decoration: none; transition: background 0.2s;
    }
    .employee-card:hover { background: #334155; }
    .emp-info { flex: 1; }
    .emp-name { color: #f8fafc; margin: 0; font-weight: 500; }
    .emp-email { color: #94a3b8; margin: 2px 0; font-size: 13px; }
    .role-tag {
      display: inline-block; background: #06b6d4; color: #fff;
      padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 600;
    }
    .arrow { color: #475569; }
    .empty { text-align: center; padding: 64px; color: #64748b; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `]
})
export class EmployeeListComponent implements OnInit {
  employees: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/users').subscribe({
      next: (data) => this.employees = data,
    });
  }
}
