import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-time-entry-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatCardModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatCheckboxModule],
  template: `
    <div class="page">
      <button routerLink="/time-tracking" class="back-btn">
        <mat-icon>arrow_back</mat-icon> Volver
      </button>

      <mat-card class="form-card">
        <h2>Nueva Entrada de Horas</h2>

        <div class="form-row">
          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Usuario</mat-label>
            <mat-select [(ngModel)]="form.userId">
              <mat-option *ngFor="let u of users" [value]="u.id">{{ u.firstName }} {{ u.lastName }}</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Proyecto</mat-label>
            <mat-select [(ngModel)]="form.projectId">
              <mat-option *ngFor="let p of projects" [value]="p.id">{{ p.name }}</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Fecha</mat-label>
            <input matInput type="date" [(ngModel)]="form.date">
          </mat-form-field>
        </div>

        <h3>Tareas</h3>
        <div *ngFor="let item of form.items; let i = index" class="item-row">
          <mat-form-field appearance="outline" style="flex:2">
            <mat-label>Descripción</mat-label>
            <input matInput [(ngModel)]="item.taskDescription" [name]="'desc' + i">
          </mat-form-field>
          <mat-form-field appearance="outline" style="flex:0.5">
            <mat-label>Horas</mat-label>
            <input matInput type="number" step="0.5" [(ngModel)]="item.hours" [name]="'hours' + i">
          </mat-form-field>
          <mat-checkbox [(ngModel)]="item.isHappy" [name]="'happy' + i">😊</mat-checkbox>
          <button mat-icon-button color="warn" (click)="removeItem(i)">
            <mat-icon>delete</mat-icon>
          </button>
        </div>

        <button mat-button (click)="addItem()" style="margin-bottom:16px">
          <mat-icon>add</mat-icon> Agregar Tarea
        </button>

        <button mat-raised-button color="primary" style="width:100%"
          (click)="onSubmit()" [disabled]="!isValid()">
          Guardar Entrada
        </button>
      </mat-card>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 700px; margin: 0 auto; }
    .back-btn { display: flex; align-items: center; gap: 4px; color: #06b6d4;
      background: none; border: none; cursor: pointer; font-size: 14px; margin-bottom: 16px; }
    .form-card { background: #1e293b; padding: 24px; }
    .form-card h2 { color: #f8fafc; margin: 0 0 20px; }
    .form-card h3 { color: #f8fafc; margin: 16px 0 8px; }
    .form-row { margin-bottom: 12px; }
    .item-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
  `]
})
export class TimeEntryFormComponent implements OnInit {
  users: any[] = [];
  projects: any[] = [];

  form = {
    userId: '',
    projectId: '',
    date: new Date().toISOString().split('T')[0],
    items: [{ hours: 0, taskDescription: '', isHappy: false }],
  };

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit() {
    this.http.get<any[]>('http://localhost:3000/api/users').subscribe({ next: (d) => this.users = d });
    this.http.get<any[]>('http://localhost:3000/api/projects').subscribe({ next: (d) => this.projects = d });
  }

  addItem() {
    this.form.items.push({ hours: 0, taskDescription: '', isHappy: false });
  }

  removeItem(index: number) {
    this.form.items.splice(index, 1);
  }

  isValid(): boolean {
    return !!this.form.userId && !!this.form.projectId && !!this.form.date
      && this.form.items.length > 0
      && this.form.items.every((i) => i.hours > 0 && i.taskDescription);
  }

  onSubmit() {
    this.http.post('http://localhost:3000/api/time-entries', this.form).subscribe({
      next: () => this.router.navigate(['/time-tracking']),
    });
  }
}
