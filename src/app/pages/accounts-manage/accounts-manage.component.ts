import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import {
  AccountsService,
  ApiAccount as Account,
  Currency,
} from '../../core/accounts.service';

@Component({
  selector: 'app-accounts-manage',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './accounts-manage.component.html',
  styleUrls: ['./accounts-manage.component.scss'],
})
export class AccountsManageComponent {
  accounts: Account[] = [];
  selected: Account | null = null;

  newCurrency: Currency = 'TRY';
  newName = ''; // UI için opsiyonel (şu an kullanılmıyor)

  loading = false;
  busy = false;
  error = '';
  msg = '';

  // Currency listesi (UI dropdown için)
  currencies: Currency[] = ['TRY', 'USD', 'EUR'];

  constructor(public router: Router, private accSvc: AccountsService, private auth: AuthService) {
    this.load();
  }

  back() {
    this.router.navigateByUrl('/accounts');
  }

  select(a: Account) {
    this.selected = a;
    this.error = '';
    this.msg = '';
  }

  load() {
    this.loading = true;
    this.error = '';
    this.msg = '';

    this.accSvc.myAccounts().subscribe({
      next: (apiAccounts: Account[]) => {
        this.accounts = apiAccounts;
        this.selected =
          this.accounts.find((x) => x.isActive) ?? this.accounts[0] ?? null;

      },
      error: (err) => {
        this.error = errorText(err, 'Hesaplar yüklenemedi');
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      },
    });
  }

  openAccount() {
    if (this.busy) return;

    this.error = '';
    this.msg = '';
    this.busy = true;

    this.accSvc.openAccount(this.newCurrency, this.newName).subscribe({
      next: (_created: Account) => {
        this.msg = 'Hesap açıldı';
        this.load();
      },
      error: (err) => {
        this.error = errorText(err, 'Hesap açılamadı');
        this.busy = false;
      },
      complete: () => {
        this.busy = false;
      },
    });
  }

  closeSelected() {
    if (this.busy) return;
    if (!this.selected) return;

    this.error = '';
    this.msg = '';

    if (!this.selected.isActive) {
      this.error = 'Bu hesap zaten kapalı';
      return;
    }

    this.busy = true;

    this.accSvc.closeAccount(this.selected.id).subscribe({
      next: () => {
        this.msg = 'Hesap kapatıldı';
        this.load();
      },
      error: (err) => {
        this.error = errorText(err, 'Hesap kapatılamadı');
        this.busy = false;
      },
      complete: () => {
        this.busy = false;
      },
    });
  }

  // UI’da “yakında” tıklanan alanlar için
  notReady(feature: string) {
    this.msg = '';
    this.error = `${feature} yakında`;
  }

  trackById(_: number, a: Account) {
    return a.id;
  }

  logout(): void {
    this.auth.logout();
  }
}
