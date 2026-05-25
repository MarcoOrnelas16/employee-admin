import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';
import { ReportsComponent } from './reports.component';

export const reportsRoutes: Routes = [
  { path: '', component: ReportsComponent, canActivate: [AuthGuard] },
];
