import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';
import { RoleGuard } from '../../core/guards/role.guard';
import { LookupsComponent } from './lookups.component';

export const adminRoutes: Routes = [
  { path: '', component: LookupsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
];
