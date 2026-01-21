import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReceiptsService } from '../../core/receipts.service';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './receipt.component.html',
  styleUrls: ['./receipt.component.scss'],
})
export class ReceiptComponent {
  transferId: number;
  receipt: any;
  error = '';
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private rSvc: ReceiptsService
  ) {
    this.transferId = Number(this.route.snapshot.paramMap.get('transferId'));
    this.load();
  }

  load() {
    this.loading = true;
    this.error = '';
    this.receipt = null;

    this.rSvc.getReceipt(this.transferId).subscribe({
      next: (res) => {
        this.receipt = res;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error || 'Receipt not found';
        this.loading = false;
      },
    });
  }

  back() {
    this.router.navigateByUrl('/accounts');
  }

  print() {
    window.print();
  }

  // Backend alanları değişirse burayı güncellersin
  get v() {
    const r = this.receipt || {};
    return {
      bankName: 'BANKLITE', // istersen "VAKIFBANK" gibi yaz
      channel: 'Şubesiz Bankacılık',
      islemTuru: r.type ?? r.transferType ?? (r.isEft ? 'EFT' : 'Havale'),
      miktar: r.amount ?? r.totalAmount ?? 0,
      currency: r.currency ?? r.currencyCode ?? 'TRY',
      hesapNo: r.fromAccountNo ?? r.fromAccountId ?? '-',
      fisNo: r.slipNo ?? r.fisNo ?? '0',
      islemTarihi: r.date ?? r.createdAt ?? r.createdOn ?? new Date().toISOString(),
      islemSaati: r.time ?? r.createdAt ?? r.createdOn ?? new Date().toISOString(),
      islemNo: r.referenceNo ?? r.reference ?? r.transactionRef ?? String(this.transferId),
      aciklama: r.description ?? r.note ?? '',
      fromName: r.fromName ?? r.senderName ?? '-',
      fromIban: r.fromIban ?? r.senderIban ?? '-',
      toName: r.toName ?? r.receiverName ?? '-',
      toIban: r.toIban ?? r.receiverIban ?? '-',
    };
  }

  formatMoney(amount: number, currency: string) {
    const map: Record<string, string> = { TRY: 'TL', USD: 'USD', EUR: 'EUR' };
    const c = map[currency] ?? currency;
    return `${Number(amount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${c}`;
  }

  // Tarih ve saat ayrı gösterelim
  formatDateOnly(d: any) {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return String(d);
    return dt.toLocaleDateString('tr-TR');
  }
  formatTimeOnly(d: any) {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return String(d);
    return dt.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  }
}
