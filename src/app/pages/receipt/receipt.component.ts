import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ReceiptsService } from '../../core/receipts.service';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './receipt.component.html',
  styleUrls: ['./receipt.component.scss'],
})
export class ReceiptComponent {
  transferId!: number;
  receipt: any;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private rSvc: ReceiptsService
  ) {
    this.transferId = Number(this.route.snapshot.paramMap.get('transferId'));
    this.load();
  }

  load() {
    this.rSvc.getReceipt(this.transferId).subscribe({
      next: (res) => (this.receipt = res),
      error: (err) => (this.error = err?.error || 'Receipt not found'),
    });
  }

  back() {
    this.location.back();
  }

  async copy() {
    if (!this.receipt) return;

    const text = [
      `Transfer ID: ${this.receipt.id}`,
      `Tarih: ${this.receipt.date}`,
      `Gönderen: ${this.receipt.fromName}`,
      `Alıcı: ${this.receipt.toName}`,
      `Tutar: ${this.receipt.amount} ${this.receipt.currency}`,
      `Durum: ${this.receipt.status}`,
      `Açıklama: ${this.receipt.note || '-'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      alert('Dekont kopyalandı ✅');
    } catch {
      alert('Kopyalama başarısız (tarayıcı izin vermedi).');
    }
  }

  print() {
    window.print();
  }
}
