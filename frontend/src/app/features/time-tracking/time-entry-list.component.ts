import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-time-entry-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatChipsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <h1>Registro de Horas</h1>
        <button mat-raised-button color="primary" routerLink="/time-tracking/new">
          <mat-icon>add</mat-icon> Nueva Entrada
        </button>
      </header>

      <div class="filters">
        <select (change)="filterByStatus($event)" class="filter-select">
          <option value="">Todas</option>
          <option value="pending">Pendientes</option>
          <option value="approved">Aprobadas</option>
          <option value="rejected">Rechazadas</option>
        </select>
      </div>

      <div class="entry-list">
        <mat-card *ngFor="let entry of filteredEntries" class="entry-card">
          <div class="entry-top">
            <div>
              <strong class="entry-user">{{ entry.user?.firstName }} {{ entry.user?.lastName }}</strong>
              <span class="entry-project">{{ entry.project?.name }}</span>
            </div>
            <span class="status-chip" [class.approved]="entry.status === 'approved'"
              [class.rejected]="entry.status === 'rejected'"
              [class.pending]="entry.status === 'pending'">
              {{ entry.status }}
            </span>
          </div>
          <div class="entry-meta">
            <span><mat-icon>calendar_today</mat-icon> {{ entry.date | date }}</span>
            <span><mat-icon>schedule</mat-icon> {{ entry.totalHours || 0 }}h</span>
          </div>
          <div *ngIf="entry.items?.length" class="entry-items">
            <div *ngFor="let item of entry.items" class="entry-item">
              <span>{{ item.taskDescription }}</span>
              <span class="item-hours">{{ item.hours }}h</span>
            </div>
          </div>
        </mat-card>
      </div>

      <div *ngIf="filteredEntries.length === 0" class="empty">
        <mat-icon>schedule</mat-icon>
        <p>Sin registros de horas</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 800px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .page-header h1 { color: #f8fafc; font-size: 28px; margin: 0; }
    .filters { margin-bottom: 16px; }
    .filter-select {
      background: #1e293b; color: #f8fafc; border: 1px solid #334155;
      padding: 8px 12px; border-radius: 8px; font-size: 14px;
    }
    .entry-list { display: flex; flex-direction: column; gap: 12px; }
    .entry-card { background: #1e293b; padding: 16px; }
    .entry-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .entry-user { color: #f8fafc; display: block; }
    .entry-project { color: #94a3b8; font-size: 13px; }
    .status-chip { padding: 2px 10px; border-radius: 10px; font-size: 11px; font-weight: 600; }
    .status-chip.approved { background: #10b981; color: #fff; }
    .status-chip.rejected { background: #ef4444; color: #fff; }
    .status-chip.pending { background: #f59e0b; color: #fff; }
    .entry-meta { display: flex; gap: 16px; font-size: 12px; color: #64748b; margin-bottom: 8px; }
    .entry-meta span { display: flex; align-items: center; gap: 4px; }
    .entry-meta mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .entry-items { border-top: 1px solid #334155; padding-top: 8px; }
    .entry-item { display: flex; justify-content: space-between; padding: 4px 0; font-size: 13px; color: #cbd5e1; }
    .item-hours { color: #06b6d4; font-weight: 600; }
    .empty { text-align: center; padding: 64px; color: #64748b; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `]
})
export class TimeEntryListComponent implements OnInit {
  entries: any[] = [];
  filteredEntries: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/time-entries').subscribe({
      next: (data) => {
        this.entries = data;
        this.filteredEntries = data;
      },
    });
  }

  filterByStatus(event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.filteredEntries = status ? this.entries.filter((e) => e.status === status) : this.entries;
  }
}
