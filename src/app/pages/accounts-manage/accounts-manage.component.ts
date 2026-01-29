import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  AccountsService,
  Account,
  ApiAccount,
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

  // ✅ UI inputlarından gelecek değerler
  depositAmount = 0;

  loading = false;
  busy = false;
  error = '';
  msg = '';

  // Currency listesi (UI dropdown için)
  currencies: Currency[] = ['TRY', 'USD', 'EUR'];

  constructor(public router: Router, private accSvc: AccountsService) {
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

  private mapApiAccount(a: ApiAccount): Account {
    return {
      id: a.id,
      currency: a.currency,
      balance: a.balance ?? 0,
      iban: a.iban ?? '',
      isActive: !a.isClosed,
      name: `Vadesiz ${a.currency}`, // API name dönmüyorsa UI adı üret
    };
  }

  load() {
    this.loading = true;
    this.error = '';
    this.msg = '';

    this.accSvc.myAccounts().subscribe({
      next: (apiAccounts: ApiAccount[]) => {
        this.accounts = (apiAccounts ?? []).map((a) => this.mapApiAccount(a));
        this.selected =
          this.accounts.find((x) => x.isActive) ?? this.accounts[0] ?? null;

        // seçili hesap değişince inputları sıfırla
        this.depositAmount = 0;
      },
      error: (err: string) => {
        this.error = err || 'Hesaplar yüklenemedi';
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

    this.accSvc.openAccount(this.newCurrency).subscribe({
      next: (_created: ApiAccount) => {
        this.msg = 'Hesap açıldı';
        this.load();
      },
      error: (err: string) => {
        this.error = err || 'Hesap açılamadı';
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
      error: (err: string) => {
        this.error = err || 'Hesap kapatılamadı';
      },
      complete: () => {
        this.busy = false;
      },
    });
  }

  // ✅ UI'dan direk butona basınca çağıracağın wrapper
  depositSelected() {
    if (this.busy) return;
    if (!this.selected) return;

    const amount = Number(this.depositAmount);

    this.error = '';
    this.msg = '';

    if (!Number.isFinite(amount) || amount <= 0) {
      this.error = 'Lütfen geçerli bir tutar gir (0’dan büyük).';
      return;
    }

    if (!this.selected.isActive) {
      this.error = 'Kapalı hesaba bakiye eklenemez.';
      return;
    }

    this.busy = true;

    this.accSvc.sandboxDeposit(this.selected.id, amount).subscribe({
      next: () => {
        this.msg = 'Bakiye eklendi';
        this.load();
      },
      error: (err: string) => {
        this.error = err || 'Deposit başarısız';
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
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
