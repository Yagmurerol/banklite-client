import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AccountsComponent } from './pages/accounts/accounts.component';
import { TransferComponent } from './pages/transfer/transfer.component';
import { ReceiptComponent } from './pages/receipt/receipt.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { AccountsManageComponent } from './pages/accounts-manage/accounts-manage.component';
import { XssDemoComponent } from './pages/xss-demo/xss-demo.component';
import { AlertsComponent } from './pages/alerts/alerts.component';
import { SettingsComponent } from './pages/settings/settings.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  { path: 'accounts', component: AccountsComponent },
  { path: 'accounts-manage', component: AccountsManageComponent }, // ✅ EKLENDİ

  { path: 'transfer', component: TransferComponent },
  { path: 'receipt/:transferId', component: ReceiptComponent },

  { path: 'alerts', component: AlertsComponent },
  { path: 'settings', component: SettingsComponent },

  { path: 'forgot-password', component: ForgotPasswordComponent },

  // Reflected XSS demo (bilerek zayıf)
  { path: 'xss-demo', component: XssDemoComponent },

  // bilinmeyen route gelirse login'e atsın
  { path: '**', redirectTo: 'login' }
];
