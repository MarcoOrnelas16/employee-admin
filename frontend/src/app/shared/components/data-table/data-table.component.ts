import { Component, Input, ViewChild, AfterViewInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatSortModule, MatPaginatorModule, MatInputModule],
  template: `
    <mat-form-field style="width:100%;margin-bottom:16px">
      <input matInput (keyup)="applyFilter($event)" placeholder="Buscar..." style="color:#f8fafc">
    </mat-form-field>
    <table mat-table [dataSource]="dataSource" matSort style="width:100%">
      <ng-container *ngFor="let col of columns">
        <ng-container [matColumnDef]="col.key">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>{{ col.label }}</th>
          <td mat-cell *matCellDef="let row">{{ row[col.key] }}</td>
        </ng-container>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columnKeys"></tr>
      <tr mat-row *matRowDef="let row; columns: columnKeys"></tr>
    </table>
    <mat-paginator [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons></mat-paginator>
  `,
  styles: [`
    table { background: transparent; }
    th { color: #94a3b8 !important; font-weight: 600; }
    td { color: #f8fafc; }
  `]
})
export class DataTableComponent implements AfterViewInit, OnChanges {
  @Input() columns: { key: string; label: string }[] = [];
  @Input() data: any[] = [];

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<any>([]);

  get columnKeys(): string[] {
    return this.columns.map((c) => c.key);
  }

  ngAfterViewInit() {
    this.dataSource.data = this.data;
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  ngOnChanges() {
    this.dataSource.data = this.data;
  }

  applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }
}
