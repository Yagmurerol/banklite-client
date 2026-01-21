import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

type Account = {
  id: number;
  name: string;       // Vadesiz TL / Vadesiz USD vs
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
export class AccountsComponent {
  // API gelince doldurursun
  accounts: Account[] = [
    {
      id: 1,
      name: 'Vadesiz TL',
      iban: 'TR12 0006 4000 0001 2345 6789 01',
      currency: 'TRY',
      balance: 12540.75,
      isActive: true,
    },
    {
      id: 2,
      name: 'Vadesiz USD',
      iban: 'TR34 0006 4000 0009 8765 4321 00',
      currency: 'USD',
      balance: 820.1,
      isActive: true,
    },
    {
      id: 3,
      name: 'Eski Hesap',
      iban: 'TR90 0006 4000 0000 1111 2222 33',
      currency: 'TRY',
      balance: 0,
      isActive: false,
    },
  ];

  // ✅ Son hareketler (demo) - istersen sonra API'ye bağlarız
  lastTx: LastTx[] = [
    { title: 'Market / POS', date: 'Bugün 14:10', amount: -240, currency: 'TL' },
    { title: 'Havale Geldi', date: 'Dün 09:22', amount: 1250, currency: 'TL' },
    { title: 'EFT Çıktı', date: '12.01.2026 16:40', amount: -500, currency: 'TL' },
  ];

  // güvenli başlangıç: ilk aktif hesap varsa onu seç
  selectedId = this.accounts.find(a => a.isActive)?.id ?? this.accounts[0]?.id ?? 0;

  showIban = false;

  // demo: son işlem/dekont (gerçekte transfer tamamlanınca set edilir)
  lastTransferId: number | null = 101;

  constructor(private router: Router) {}

  get selected(): Account | undefined {
    return this.accounts.find(a => a.id === this.selectedId);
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

  // ---- aksiyonlar (şimdilik demo) ----
  openDemandAccount() {
    alert('Vadesiz hesap açma (API bağlanacak).');
  }

  closeAccount(acc: Account) {
    if (!acc.isActive) return;

    const ok = confirm(`${acc.name} hesabını kapatmak istiyor musun?`);
    if (!ok) return;

    // demo kapatma
    acc.isActive = false;

    // seçili hesap kapandıysa, aktif bir hesaba geç
    if (this.selectedId === acc.id) {
      const nextActive = this.accounts.find(a => a.isActive);
      this.selectedId = nextActive?.id ?? (this.accounts[0]?.id ?? 0);
    }

    alert('Hesap kapatıldı (demo).');
  }

  /**
   * Accounts ekranından Transfer ekranına git:
   * /transfer?type=eft|havale&from=<selectedId>
   */
  goTransfer(type: 'havale' | 'eft') {
    if (!this.selectedId) {
      alert('Önce bir hesap seçmelisin.');
      return;
    }

    // ✅ seçili hesap kapalıysa transferi engelle
    const acc = this.accounts.find(a => a.id === this.selectedId);
    if (acc && !acc.isActive) {
      alert('Seçili hesap kapalı. Lütfen aktif bir hesap seç.');
      return;
    }

    this.router.navigate(['/transfer'], {
      queryParams: { type, from: this.selectedId }
    });
  }

  // İstersen hesap kartının içinden direkt o hesaptan transfer başlatmak için:
  goTransferFrom(type: 'havale' | 'eft', fromId: number) {
    const acc = this.accounts.find(a => a.id === fromId);
    if (acc && !acc.isActive) {
      alert('Bu hesap kapalı. Aktif bir hesap seç.');
      return;
    }

    this.router.navigate(['/transfer'], {
      queryParams: { type, from: fromId }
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
