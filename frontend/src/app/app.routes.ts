import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login';
import { ShellComponent } from './pages/shell/shell';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { SalesComponent } from './pages/sales/sales';
import { AdminComponent } from './pages/admin/admin';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'sales', component: SalesComponent },
      { path: 'distributor', component: SalesComponent, data: { distributor: true } },
      { path: 'admin', component: AdminComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
