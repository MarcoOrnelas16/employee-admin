import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes) },
  { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes) },
  { path: 'employees', loadChildren: () => import('./features/employees/employees.routes').then(m => m.employeesRoutes) },
  { path: 'projects', loadChildren: () => import('./features/projects/projects.routes').then(m => m.projectsRoutes) },
  { path: 'time-tracking', loadChildren: () => import('./features/time-tracking/time-tracking.routes').then(m => m.timeTrackingRoutes) },
  { path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes) },
  { path: 'reports', loadChildren: () => import('./features/reports/reports.routes').then(m => m.reportsRoutes) },
];
