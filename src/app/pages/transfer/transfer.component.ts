import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountsService } from '../../core/accounts.service';
import { BeneficiariesService, Beneficiary } from '../../core/beneficiaries.service';
import { TransfersService } from '../../core/transfers.service';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.scss'],
})
export class TransferComponent {
  accounts: any[] = [];
  beneficiaries: Beneficiary[] = [];
  fromAccountId: number | null = null;

  type: 'Havale' | 'EFT' = 'Havale';
  toName = '';
  toIban = '';
  amount: number | null = null;
  description = '';

  // 2FA
  transferId: number | null = null;
  challengeId: number | null = null;
  otpFromApi = '';
  codeInput = '';

  // Receipt
  receiptNo = '';

  msg = '';
  error = '';
  loading = false;

  constructor(
    private accSvc: AccountsService,
    private benSvc: BeneficiariesService,
    private trSvc: TransfersService,
        public router: Router,
    private route: ActivatedRoute
  ) {
    // URL query paramları (type/from)
    this.route.queryParamMap.subscribe((qp) => {
      const t = (qp.get('type') || '').toLowerCase();
      const f = qp.get('from');

      if (t === 'eft') this.type = 'EFT';
      if (t === 'havale') this.type = 'Havale';

      const n = f ? Number(f) : NaN;
      if (Number.isFinite(n)) this.fromAccountId = n;
    });

    // hesapları yükle
    this.accSvc.myAccounts().subscribe({
      next: (res: any[]) => {
        this.accounts = res;
        if (res.length && !this.fromAccountId) this.fromAccountId = res[0].id;
      },
      error: () => {
        this.error = 'Could not load accounts. Login first.';
      },
    });

    // Kayıtlı kişileri yükle
    this.benSvc.list().subscribe({
      next: (res) => {
        this.beneficiaries = res;
      },
      error: () => {
        // Hata sessiz (opsiyonel)
      }
    });
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }

  selectBeneficiary(ben: Beneficiary): void {
    this.toName = ben.name;
    this.toIban = ben.iban;
  }

  fillAllBalance(): void {
    const acc = this.accounts.find((a) => a.id === this.fromAccountId);
    const bal = acc?.balance ?? acc?.currentBalance ?? null;
    if (bal != null) this.amount = Number(bal);
  }

  initiate = (): void => {
    this.msg = '';
    this.error = '';
    this.transferId = null;
    this.challengeId = null;
    this.otpFromApi = '';
    this.codeInput = '';
    this.receiptNo = '';

    if (!this.fromAccountId) {
      this.error = 'Gönderen hesap seç.';
      return;
    }

    if (!this.toIban || this.toIban.trim().length < 10) {
      this.error = 'Geçerli IBAN gir.';
      return;
    }

    if (this.amount == null || this.amount <= 0) {
      this.error = 'Tutar gir.';
      return;
    }

    const payload: any = {
      fromAccountId: this.fromAccountId,
      toIban: this.toIban,
      amount: this.amount,
      // toName: this.toName,
      // description: this.description,
    };

    this.loading = true;

    const timeout = setTimeout(() => {
      this.loading = false;
      this.error = 'İşlem zaman aşımına uğradı. Lütfen tekrar deneyin.';
    }, 15000); // 15 saniye timeout

    const req =
      this.type === 'Havale'
        ? this.trSvc.initiateHavale(payload)
        : this.trSvc.initiateEft(payload);

    req.subscribe({
      next: (res: any) => {
        clearTimeout(timeout);
        this.loading = false;
        this.transferId = res.transferId;
        this.otpFromApi = res.otpDevHint || res.otpHint || ''; // sandbox OTP
        
        if (res.otpRequired) {
          this.msg = '2FA gerekli. OTP kodunu gir ve Onayla.';
        } else {
          // OTP gerekmiyor ama para ancak onay isteğiyle aktarılır
          this.complete();
        }
      },
      error: (err: any) => {
        clearTimeout(timeout);
        this.loading = false;
        this.error = err?.error?.error || 'Transfer başlatılamadı';
      },
    });
  };

  confirm = (): void => {
    this.msg = '';
    this.error = '';

    if (!this.transferId) {
      this.error = 'Transfer ID bulunamadı.';
      return;
    }

    if (!this.codeInput) {
      this.error = 'OTP gir.';
      return;
    }

    this.complete(this.codeInput);
  };

  private complete(otpCode?: string): void {
    if (!this.transferId) return;

    this.loading = true;

    const timeout = setTimeout(() => {
      this.loading = false;
      this.error = 'Onay zaman aşımına uğradı. Lütfen tekrar deneyin.';
    }, 15000); // 15 saniye timeout

    this.trSvc
      .confirm2fa({ transferId: this.transferId, otpCode })
      .subscribe({
        next: (res: any) => {
          clearTimeout(timeout);
          this.loading = false;
          
          // Dekont bilgisi
          const now = new Date();
          this.receiptNo = `RCPT-${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}-${this.transferId?.toString().padStart(6,'0')}`;
          
          this.msg = '✅ Transfer başarıyla gönderildi!';
          
          // 2 saniye sonra dekont sayfasına yönlendir
          setTimeout(() => {
            this.router.navigateByUrl(`/receipt/${this.transferId}`);
          }, 2000);
        },
        error: (err: any) => {
          clearTimeout(timeout);
          this.loading = false;
          this.error = err?.error?.error || 'Transfer onaylanamadı';
        },
      });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
