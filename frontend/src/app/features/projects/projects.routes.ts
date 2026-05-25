import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';
import { ProjectListComponent } from './project-list.component';
import { ProjectDetailComponent } from './project-detail.component';

export const projectsRoutes: Routes = [
  { path: '', component: ProjectListComponent, canActivate: [AuthGuard] },
  { path: ':id', component: ProjectDetailComponent, canActivate: [AuthGuard] },
];
