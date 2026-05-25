import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-lookups',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatTabsModule, MatTableModule, MatIconModule, MatButtonModule, MatInputModule, MatSelectModule, MatDialogModule],
  template: `
    <div class="page">
      <h1>Administración</h1>

      <mat-tab-group>
        <mat-tab label="Regiones">
          <div class="tab-content">
            <div class="add-row">
              <mat-form-field appearance="outline">
                <input matInput placeholder="Nombre" [(ngModel)]="newRegion">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addItem('regions', newRegion, 'newRegion')">Agregar</button>
            </div>
            <table mat-table [dataSource]="regions" class="lookup-table">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let r">{{ r.name }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let r">
                  <button mat-icon-button color="warn" (click)="deleteItem('regions', r.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="['name', 'actions']"></tr>
              <tr mat-row *matRowDef="let r; columns: ['name', 'actions']"></tr>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Ubicaciones">
          <div class="tab-content">
            <div class="add-row">
              <mat-form-field appearance="outline"><input matInput placeholder="Nombre" [(ngModel)]="newLocation"></mat-form-field>
              <mat-form-field appearance="outline">
                <mat-select placeholder="Región" [(ngModel)]="newLocationRegion">
                  <mat-option *ngFor="let r of regions" [value]="r.id">{{ r.name }}</mat-option>
                </mat-select>
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="addLocation()">Agregar</button>
            </div>
            <table mat-table [dataSource]="locations" class="lookup-table">
              <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let l">{{ l.name }}</td></ng-container>
              <ng-container matColumnDef="region"><th mat-header-cell *matHeaderCellDef>Región</th><td mat-cell *matCellDef="let l">{{ l.region?.name }}</td></ng-container>
              <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let l"><button mat-icon-button color="warn" (click)="deleteItem('locations', l.id)"><mat-icon>delete</mat-icon></button></td></ng-container>
              <tr mat-header-row *matHeaderRowDef="['name', 'region', 'actions']"></tr>
              <tr mat-row *matRowDef="let l; columns: ['name', 'region', 'actions']"></tr>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Departamentos">
          <div class="tab-content">
            <div class="add-row">
              <mat-form-field appearance="outline"><input matInput placeholder="Nombre" [(ngModel)]="newField"></mat-form-field>
              <button mat-raised-button color="primary" (click)="addItem('fields', newField, 'newField')">Agregar</button>
            </div>
            <table mat-table [dataSource]="fields" class="lookup-table">
              <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let f">{{ f.name }}</td></ng-container>
              <ng-container matColumnDef="isApproved"><th mat-header-cell *matHeaderCellDef>Aprobado</th><td mat-cell *matCellDef="let f">{{ f.isApproved ? '✅' : '❌' }}</td></ng-container>
              <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let f"><button mat-icon-button color="warn" (click)="deleteItem('fields', f.id)"><mat-icon>delete</mat-icon></button></td></ng-container>
              <tr mat-header-row *matHeaderRowDef="['name', 'isApproved', 'actions']"></tr>
              <tr mat-row *matRowDef="let f; columns: ['name', 'isApproved', 'actions']"></tr>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Seniorities">
          <div class="tab-content">
            <div class="add-row">
              <mat-form-field appearance="outline"><input matInput placeholder="Nombre" [(ngModel)]="newSeniority"></mat-form-field>
              <button mat-raised-button color="primary" (click)="addItem('seniorities', newSeniority, 'newSeniority')">Agregar</button>
            </div>
            <table mat-table [dataSource]="seniorities" class="lookup-table">
              <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let s">{{ s.name }}</td></ng-container>
              <ng-container matColumnDef="isApproved"><th mat-header-cell *matHeaderCellDef>Aprobado</th><td mat-cell *matCellDef="let s">{{ s.isApproved ? '✅' : '❌' }}</td></ng-container>
              <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let s"><button mat-icon-button color="warn" (click)="deleteItem('seniorities', s.id)"><mat-icon>delete</mat-icon></button></td></ng-container>
              <tr mat-header-row *matHeaderRowDef="['name', 'isApproved', 'actions']"></tr>
              <tr mat-row *matRowDef="let s; columns: ['name', 'isApproved', 'actions']"></tr>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Clientes">
          <div class="tab-content">
            <div class="add-row">
              <mat-form-field appearance="outline"><input matInput placeholder="Nombre" [(ngModel)]="newClient"></mat-form-field>
              <button mat-raised-button color="primary" (click)="addItem('clients', newClient, 'newClient')">Agregar</button>
            </div>
            <table mat-table [dataSource]="clients" class="lookup-table">
              <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let c">{{ c.name }}</td></ng-container>
              <ng-container matColumnDef="isApproved"><th mat-header-cell *matHeaderCellDef>Aprobado</th><td mat-cell *matCellDef="let c">{{ c.isApproved ? '✅' : '❌' }}</td></ng-container>
              <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef></th><td mat-cell *matCellDef="let c"><button mat-icon-button color="warn" (click)="deleteItem('clients', c.id)"><mat-icon>delete</mat-icon></button></td></ng-container>
              <tr mat-header-row *matHeaderRowDef="['name', 'isApproved', 'actions']"></tr>
              <tr mat-row *matRowDef="let c; columns: ['name', 'isApproved', 'actions']"></tr>
            </table>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .page { padding: 24px; max-width: 900px; margin: 0 auto; }
    .page h1 { color: #f8fafc; font-size: 28px; margin: 0 0 24px; }
    .tab-content { padding: 20px 0; }
    .add-row { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
    .lookup-table { width: 100%; }
    th { color: #94a3b8 !important; font-weight: 600; }
    td { color: #f8fafc; }
  `]
})
export class LookupsComponent implements OnInit {
  regions: any[] = [];
  locations: any[] = [];
  fields: any[] = [];
  seniorities: any[] = [];
  clients: any[] = [];

  newRegion = '';
  newLocation = '';
  newLocationRegion = '';
  newField = '';
  newSeniority = '';
  newClient = '';

  constructor(private http: HttpClient, private dialog: MatDialog) {}

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.http.get<any[]>('http://localhost:3000/api/regions').subscribe({ next: (d) => this.regions = d });
    this.http.get<any[]>('http://localhost:3000/api/locations').subscribe({ next: (d) => this.locations = d });
    this.http.get<any[]>('http://localhost:3000/api/fields').subscribe({ next: (d) => this.fields = d });
    this.http.get<any[]>('http://localhost:3000/api/seniorities').subscribe({ next: (d) => this.seniorities = d });
    this.http.get<any[]>('http://localhost:3000/api/clients').subscribe({ next: (d) => this.clients = d });
  }

  addItem(endpoint: string, name: string, field: string) {
    if (!name.trim()) return;
    this.http.post(`http://localhost:3000/api/${endpoint}`, { name }).subscribe({
      next: () => { this.loadAll(); (this as any)[field] = ''; },
    });
  }

  addLocation() {
    if (!this.newLocation.trim() || !this.newLocationRegion) return;
    this.http.post('http://localhost:3000/api/locations', { name: this.newLocation, regionId: this.newLocationRegion }).subscribe({
      next: () => { this.loadAll(); this.newLocation = ''; this.newLocationRegion = ''; },
    });
  }

  deleteItem(endpoint: string, id: string) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirmar', message: '¿Eliminar este elemento?' },
    });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.http.delete(`http://localhost:3000/api/${endpoint}/${id}`).subscribe({
          next: () => this.loadAll(),
        });
      }
    });
  }
}
