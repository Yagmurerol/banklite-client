import { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accounts' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: 'accounts', loadComponent: () => import('./pages/accounts/accounts.component').then((m) => m.AccountsComponent) },
      { path: 'accounts-manage', loadComponent: () => import('./pages/accounts-manage/accounts-manage.component').then((m) => m.AccountsManageComponent) },
      { path: 'transfer', loadComponent: () => import('./pages/transfer/transfer.component').then((m) => m.TransferComponent) },
      { path: 'receipt/:transferId', loadComponent: () => import('./pages/receipt/receipt.component').then((m) => m.ReceiptComponent) },
      { path: 'alerts', loadComponent: () => import('./pages/alerts/alerts.component').then((m) => m.AlertsComponent) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent) },
    ],
  },
  { path: '**', redirectTo: 'accounts' },
];
