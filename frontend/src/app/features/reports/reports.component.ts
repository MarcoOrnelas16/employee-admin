import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatTableModule],
  template: `
    <div class="page">
      <h1>Reportes</h1>

      <mat-card class="filters-card">
        <div class="filters-row">
          <mat-form-field appearance="outline">
            <mat-label>Usuario</mat-label>
            <mat-select [(ngModel)]="filters.userId">
              <mat-option value="">Todos</mat-option>
              <mat-option *ngFor="let u of users" [value]="u.id">{{ u.firstName }} {{ u.lastName }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Proyecto</mat-label>
            <mat-select [(ngModel)]="filters.projectId">
              <mat-option value="">Todos</mat-option>
              <mat-option *ngFor="let p of projects" [value]="p.id">{{ p.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Desde</mat-label>
            <input matInput type="date" [(ngModel)]="filters.from">
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Hasta</mat-label>
            <input matInput type="date" [(ngModel)]="filters.to">
          </mat-form-field>

          <button mat-raised-button color="primary" (click)="loadReport()">
            <mat-icon>search</mat-icon> Generar
          </button>
        </div>
      </mat-card>

      <div *ngIf="reportData.length > 0" class="report-results">
        <table mat-table [dataSource]="reportData" class="report-table">
          <ng-container matColumnDef="user">
            <th mat-header-cell *matHeaderCellDef>Usuario</th>
            <td mat-cell *matCellDef="let r">{{ r.userName }}</td>
          </ng-container>
          <ng-container matColumnDef="project">
            <th mat-header-cell *matHeaderCellDef>Proyecto</th>
            <td mat-cell *matCellDef="let r">{{ r.projectName }}</td>
          </ng-container>
          <ng-container matColumnDef="totalHours">
            <th mat-header-cell *matHeaderCellDef>Horas</th>
            <td mat-cell *matCellDef="let r">{{ r.totalHours }}</td>
          </ng-container>
          <ng-container matColumnDef="entries">
            <th mat-header-cell *matHeaderCellDef>Entradas</th>
            <td mat-cell *matCellDef="let r">{{ r.entryCount }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let r; columns: displayedColumns"></tr>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 1000px; margin: 0 auto; }
    .page h1 { color: #f8fafc; font-size: 28px; margin: 0 0 24px; }
    .filters-card { background: #1e293b; padding: 20px; margin-bottom: 24px; }
    .filters-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .report-table { width: 100%; }
    th { color: #94a3b8 !important; font-weight: 600; }
    td { color: #f8fafc; }
    .report-results { background: #1e293b; border-radius: 8px; padding: 16px; }
  `]
})
export class ReportsComponent implements OnInit {
  users: any[] = [];
  projects: any[] = [];
  reportData: any[] = [];
  displayedColumns = ['user', 'project', 'totalHours', 'entries'];

  filters = { userId: '', projectId: '', from: '', to: '' };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/users').subscribe({ next: (d) => this.users = d });
    this.http.get<any[]>('http://localhost:3000/api/projects').subscribe({ next: (d) => this.projects = d });
  }

  loadReport() {
    const params = new URLSearchParams();
    if (this.filters.userId) params.set('userId', this.filters.userId);
    if (this.filters.projectId) params.set('projectId', this.filters.projectId);
    if (this.filters.from) params.set('from', this.filters.from);
    if (this.filters.to) params.set('to', this.filters.to);

    this.http.get<any[]>('http://localhost:3000/api/time-entries?' + params.toString()).subscribe({
      next: (entries) => {
        const grouped: Record<string, any> = {};
        entries.forEach((e: any) => {
          const key = `${e.user?.id}-${e.project?.id}`;
          if (!grouped[key]) {
            grouped[key] = {
              userName: `${e.user?.firstName} ${e.user?.lastName}`,
              projectName: e.project?.name,
              totalHours: 0,
              entryCount: 0,
            };
          }
          grouped[key].totalHours += e.totalHours || 0;
          grouped[key].entryCount += 1;
        });
        this.reportData = Object.values(grouped);
      },
    });
  }
}
