import { Routes } from '@angular/router';
import { AdminUsersComponent } from './components/admin-users/admin-users.component';
import { ForbiddenComponent } from './components/forbidden/forbidden.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', pathMatch: 'full', redirectTo: 'admin/users' },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./components/dashboard-shell/dashboard-shell.component').then((m) => m.DashboardShellComponent),
  },
  {
    path: 'admin/users',
    component: AdminUsersComponent,
    canActivate: [roleGuard],
    data: { permissions: ['AUTHORIZATION:WRITE'] },
  },
  { path: 'forbidden', component: ForbiddenComponent },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];
