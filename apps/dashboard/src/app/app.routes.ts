import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { DashboardComponent } from './features/auth/login/dashboard/dashboard.component';
import { AuthGuard } from './core/auth/auth.guard';
import { AuditLogComponent } from './features/auth/login/audit-log/audit-log.component';

export const appRoutes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'audit-logs',
    canActivate: [AuthGuard],
    component: AuditLogComponent,
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
