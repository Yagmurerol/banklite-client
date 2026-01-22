import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { AccountsComponent } from './pages/accounts/accounts.component';
import { TransferComponent } from './pages/transfer/transfer.component';
import { ReceiptComponent } from './pages/receipt/receipt.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { AccountsManageComponent } from './pages/accounts-manage/accounts-manage.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  { path: 'accounts', component: AccountsComponent },
  { path: 'accounts-manage', component: AccountsManageComponent }, // ✅ EKLENDİ

  { path: 'transfer', component: TransferComponent },
  { path: 'receipt/:transferId', component: ReceiptComponent },

  { path: 'forgot-password', component: ForgotPasswordComponent },

  // bilinmeyen route gelirse login'e atsın
  { path: '**', redirectTo: 'login' }
];
