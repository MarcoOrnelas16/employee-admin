import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';
import { EmployeeListComponent } from './employee-list.component';
import { EmployeeDetailComponent } from './employee-detail.component';

export const employeesRoutes: Routes = [
  { path: '', component: EmployeeListComponent, canActivate: [AuthGuard] },
  { path: ':id', component: EmployeeDetailComponent, canActivate: [AuthGuard] },
];
