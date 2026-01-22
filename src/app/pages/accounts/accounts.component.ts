import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AccountsService, ApiAccount } from '../../core/accounts.service';

type Account = {
  id: number;
  name: string;
  iban: string;
  currency: 'TRY' | 'USD' | 'EUR';
  balance: number;
  isActive: boolean;
};

type LastTx = {
  title: string;
  date: string;
  amount: number;
  currency: 'TL' | 'USD' | 'EUR';
};

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './accounts.component.html',
  styleUrls: ['./accounts.component.scss'],
})
export class AccountsComponent implements OnInit {
  loading = false;
  error = '';

  accounts: Account[] = [];

  lastTx: LastTx[] = [
    { title: 'Market / POS', date: 'Bugün 14:10', amount: -240, currency: 'TL' },
    { title: 'Havale Geldi', date: 'Dün 09:22', amount: 1250, currency: 'TL' },
    { title: 'EFT Çıktı', date: '12.01.2026 16:40', amount: -500, currency: 'TL' },
  ];

  selectedId = 0;
  showIban = false;

  lastTransferId: number | null = 101;

  constructor(private router: Router, private accSvc: AccountsService) {}

  ngOnInit() {
    this.loadAccounts();
  }

  notReady(name: string) {
    alert(`${name} sayfası henüz yok (demo).`);
  }

  get selected(): Account | undefined {
    return this.accounts.find(a => a.id === this.selectedId);
  }

  back() {
    this.router.navigateByUrl('/login');
  }

  refresh() {
    this.loadAccounts();
  }

  // ✅ NEW butonu buraya bağlandı
  goManageAccounts() { debugger;
    this.router.navigateByUrl('/accounts-manage');
  }

  selectAccount(id: number) {
    this.selectedId = id;

    const acc = this.accounts.find(a => a.id === this.selectedId);
    if (acc && !acc.isActive) {
      alert('Bu hesap kapalı. Aktif bir hesap seç.');
      const nextActive = this.accounts.find(x => x.isActive);
      this.selectedId = nextActive?.id ?? (this.accounts[0]?.id ?? 0);
    }
  }

  formatMoney(amount: number, currency: Account['currency']) {
    const map: Record<Account['currency'], string> = { TRY: '₺', USD: '$', EUR: '€' };
    return `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${map[currency]}`;
  }

  maskedIban(iban: string) {
    const plain = (iban ?? '').replace(/\s+/g, '');
    if (plain.length < 10) return iban;
    const start = plain.slice(0, 6);
    const end = plain.slice(-4);
    return `${start} **** **** **** ${end}`.replace(/(.{4})/g, '$1 ').trim();
  }

  async copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      alert('IBAN kopyalandı ✅');
    } catch {
      alert('Kopyalanamadı (tarayıcı izin vermedi).');
    }
  }

  // ------- API -------
  private loadAccounts() {
    this.loading = true;
    this.error = '';
    this.accSvc.myAccounts().subscribe({
      next: (apiAccounts: ApiAccount[]) => {
        this.accounts = (apiAccounts ?? []).map(a => this.mapApiAccount(a));
        this.loading = false;

        const nextActive = this.accounts.find(x => x.isActive);
        this.selectedId = nextActive?.id ?? (this.accounts[0]?.id ?? 0);
      },
      error: (err: string) => {
        this.loading = false;
        this.error = err || 'Hesaplar alınamadı';
      },
    });
  }

  private mapApiAccount(a: ApiAccount): Account {
    const isActive = !a.isClosed;

    const title = a.currency === 'TRY' ? 'TL' : a.currency;
    const name = isActive ? `Vadesiz ${title}` : `Kapalı Hesap (${title})`;

    return {
      id: a.id,
      name,
      iban: a.iban ?? '',
      currency: a.currency,
      balance: a.balance ?? 0,
      isActive,
    };
  }

  closeAccount(acc: Account) {
    if (!acc.isActive) return;

    const ok = confirm(`${acc.name} hesabını kapatmak istiyor musun?`);
    if (!ok) return;

    this.loading = true;
    this.error = '';

    this.accSvc.closeAccount(acc.id).subscribe({
      next: () => {
        this.loading = false;
        alert('Hesap kapatıldı ✅');
        this.loadAccounts();
      },
      error: (err: string) => {
        this.loading = false;
        alert(err || 'Hesap kapatılamadı');
      },
    });
  }

  goTransfer(type: 'havale' | 'eft') {
    if (!this.selectedId) {
      alert('Önce bir hesap seçmelisin.');
      return;
    }

    const acc = this.accounts.find(a => a.id === this.selectedId);
    if (acc && !acc.isActive) {
      alert('Seçili hesap kapalı. Lütfen aktif bir hesap seç.');
      return;
    }

    this.router.navigate(['/transfer'], {
      queryParams: { type, from: this.selectedId },
    });
  }

  goReceipt() {
    if (!this.lastTransferId) {
      alert('Henüz dekont oluşturulacak bir transfer yok.');
      return;
    }
    this.router.navigate(['/receipt', this.lastTransferId]);
  }
}
