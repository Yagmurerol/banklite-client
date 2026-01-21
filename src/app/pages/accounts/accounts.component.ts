import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AccountsService } from '../../core/accounts.service';

type Account = {
  id: number;
  name: string; // Vadesiz TL / Vadesiz USD vs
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

// API'den gelen Account modeli (senin .NET tarafına göre)
type ApiAccount = {
  id: number;
  userId: number;
  iban: string;
  balance: number;
  currency: 'TRY' | 'USD' | 'EUR';
  isClosed: boolean;
  createdAt: string; // ISO
  closedAt?: string | null;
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

  currencyModal = false;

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

  onAccountChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const id = Number(select.value);
    this.selectAccount(id);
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

  refresh() {
    this.loadAccounts();
  }

  openNewMenu() {
    this.currencyModal = true;
  }

  closeNewMenu() {
    this.currencyModal = false;
  }

  formatMoney(amount: number, currency: Account['currency']) {
    const map: Record<Account['currency'], string> = { TRY: '₺', USD: '$', EUR: '€' };
    return `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${map[currency]}`;
  }

  maskedIban(iban: string) {
    const plain = iban.replace(/\s+/g, '');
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

  // ------- API bağlanan kısım -------
  private loadAccounts() {
    this.loading = true;
    this.error = '';

    this.accSvc.myAccounts().subscribe({
      next: (apiAccounts) => {
        this.accounts = (apiAccounts ?? []).map(a => this.mapApiAccount(a));
        this.loading = false;

        const nextActive = this.accounts.find(x => x.isActive);
        this.selectedId = nextActive?.id ?? (this.accounts[0]?.id ?? 0);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error || 'Hesaplar alınamadı';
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
      iban: a.iban,
      currency: a.currency,
      balance: a.balance,
      isActive,
    };
  }

  // ✅ FIX: currency parametresine varsayılan değer verdik
  // Böylece HTML'de openDemandAccount() çağrısı da çalışır.
  openDemandAccount(currency: 'TRY' | 'USD' | 'EUR' = 'TRY') {
    this.loading = true;
    this.error = '';
    this.currencyModal = false;

    this.accSvc.openAccount(currency).subscribe({
      next: () => {
        this.loading = false;
        alert(`Vadesiz ${currency === 'TRY' ? 'TL' : currency} hesabı açıldı ✅`);
        this.loadAccounts();
      },
      error: (err) => {
        this.loading = false;
        alert(err?.error || 'Hesap açılamadı');
      },
    });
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
      error: (err) => {
        this.loading = false;
        alert(err?.error || 'Hesap kapatılamadı');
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

  goTransferFrom(type: 'havale' | 'eft', fromId: number) {
    const acc = this.accounts.find(a => a.id === fromId);
    if (acc && !acc.isActive) {
      alert('Bu hesap kapalı. Aktif bir hesap seç.');
      return;
    }

    this.router.navigate(['/transfer'], {
      queryParams: { type, from: fromId },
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
