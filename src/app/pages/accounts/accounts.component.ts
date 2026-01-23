import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AccountsService, ApiAccount, Currency } from '../../core/accounts.service';
import { TransfersService } from '../../core/transfers.service';
import { finalize } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.scss'],
})
export class AccountsComponent implements OnInit {
  accounts: ApiAccount[] = [];
  selectedId: number | null = null;
  selected: ApiAccount | null = null;
  loading = false;
  creating = false;
  error = '';
  showIban = false;
  lastTx: any[] = []; // Mock data için
  
  // Dekont listesi
  showReceipts = false;
  receipts: any[] = [];
  loadingReceipts = false;

  newName = '';
  newCurrency: Currency = 'TRY';
  newDeposit = 0;

  constructor(
    private accountsService: AccountsService,
    private transfersService: TransfersService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();
    
    // 10 saniye timeout
    const timeout = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.error = 'Hesaplar yüklenemedi (zaman aşımı)';
        this.cdr.detectChanges();
      }
    }, 10000);

    this.accountsService
      .myAccounts()
      .subscribe({
        next: (data) => {
          clearTimeout(timeout);
          this.loading = false;
          this.accounts = data;
          console.log('Accounts loaded:', data);
          if (data.length > 0) {
            if (!this.selectedId) {
              this.selectedId = data[0].id;
              this.selectAccount(this.selectedId);
            }
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          clearTimeout(timeout);
          this.loading = false;
          this.error = err || 'Failed to load accounts';
          console.error('Load accounts error:', err);
          this.cdr.detectChanges();
        },
      });
  }

  selectAccount(id: number): void {
    this.selectedId = id;
    this.selected = this.accounts.find(a => a.id === id) || null;
  }

  refresh(): void {
    this.loadAccounts();
  }

  seedData(): void {
    this.loading = true;
    this.accountsService.seed().subscribe({
      next: () => {
        // Seed başarılı, hesapları yeniden yükle
        this.loadAccounts();
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Demo hesaplar oluşturulamadı: ' + (typeof err === 'string' ? err : 'Unknown error');
        console.error('Seed error:', err);
      }
    });
  }

  createAccount(): void {
    if (this.creating) return;

    const name = this.newName.trim();
    const currency = this.newCurrency;
    const initial = Number(this.newDeposit) || 0;

    this.creating = true;
    this.error = '';

    this.accountsService
      .openAccount(currency, name, initial)
      .pipe(finalize(() => (this.creating = false)))
      .subscribe({
        next: (acc) => {
          this.accounts = [...this.accounts, acc];
          this.selectAccount(acc.id);
          this.newName = '';
          this.newDeposit = 0;
        },
        error: (err) => {
          this.error = err || 'Hesap açılamadı';
        },
      });
  }

  formatMoney(amount: number, currency: string): string {
    return `${amount.toFixed(2)} ${currency}`;
  }

  maskedIban(iban: string): string {
    if (iban.length < 8) return iban;
    return iban.substring(0, 8) + '****' + iban.substring(iban.length - 4);
  }

  copy(text: string): void {
    navigator.clipboard.writeText(text);
    alert('IBAN kopyalandı!');
  }

  goManageAccounts(): void {
    this.router.navigate(['/accounts-manage']);
  }

  closeAccount(account: ApiAccount): void {
    if (!confirm(`${account.iban} hesabını kapatmak istediğinizden emin misiniz?`)) {
      return;
    }

    this.loading = true;
    this.accountsService
      .closeAccount(account.id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          alert('Hesap kapatıldı');
          this.loadAccounts();
        },
        error: (err) => {
          alert('Hata: ' + err);
        },
      });
  }

  goTransfer(type: string): void {
    if (!this.selected?.isActive) {
      alert('Aktif bir hesap seçiniz');
      return;
    }
    this.router.navigate(['/transfer'], { queryParams: { type } });
  }

  toggleReceipts(): void {
    this.showReceipts = !this.showReceipts;
    
    if (this.showReceipts && this.receipts.length === 0) {
      this.loadReceipts();
    }
  }

  loadReceipts(): void {
    this.loadingReceipts = true;
    this.transfersService.list().subscribe({
      next: (data: any[]) => {
        this.receipts = data;
        this.loadingReceipts = false;
      },
      error: (err) => {
        console.error('Dekont yüklenemedi:', err);
        this.loadingReceipts = false;
      }
    });
  }

  viewReceipt(transferId: number): void {
    this.router.navigate(['/receipt', transferId]);
  }

  goReceipt(): void {
    this.router.navigate(['/receipt', 1]); // Mock transfer ID
  }

  notReady(feature: string): void {
    alert(`${feature} özelliği henüz hazır değil`);
  }

  back(): void {
    window.history.back();
  }

  goToManage(): void {
    this.router.navigate(['/accounts-manage']);
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
