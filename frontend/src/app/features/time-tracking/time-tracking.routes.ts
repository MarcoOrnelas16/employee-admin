import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';
import { TimeEntryListComponent } from './time-entry-list.component';
import { TimeEntryFormComponent } from './time-entry-form.component';

export const timeTrackingRoutes: Routes = [
  { path: '', component: TimeEntryListComponent, canActivate: [AuthGuard] },
  { path: 'new', component: TimeEntryFormComponent, canActivate: [AuthGuard] },
];
