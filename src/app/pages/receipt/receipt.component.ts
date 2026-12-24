import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { errorText } from '../../core/api-error';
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
  receipt: any = null;
  receiptData: any = null;
  error = '';
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private rSvc: ReceiptsService
  ) {
    // URL'den transferId al
    const id = this.route.snapshot.paramMap.get('transferId') || this.route.snapshot.queryParamMap.get('id');
    this.transferId = Number(id);
    this.load();
  }

  load() {
    this.loading = true;
    this.rSvc.getReceipt(this.transferId).subscribe({
      next: (res) => {
        this.receipt = res;
        // JSON parse et
        try {
          this.receiptData = JSON.parse(res.contentJson);
        } catch {
          this.receiptData = {};
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = errorText(err, 'Dekont bulunamadı');
        this.loading = false;
      },
    });
  }

  back() {
    this.location.back();
  }

  async copy() {
    if (!this.receiptData) return;

    const text = [
      `Dekont No: ${this.receipt.receiptNo}`,
      `Transfer ID: ${this.receiptData.transferId}`,
      `Tarih: ${new Date(this.receiptData.completedAt || this.receiptData.createdAt).toLocaleString('tr-TR')}`,
      `Gönderen Hesap ID: ${this.receiptData.fromAccountId}`,
      `Alıcı IBAN: ${this.receiptData.toIban}`,
      `Tutar: ${this.receiptData.amount} ${this.receiptData.currency || 'TRY'}`,
      `Açıklama: ${this.receiptData.description || '-'}`,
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
