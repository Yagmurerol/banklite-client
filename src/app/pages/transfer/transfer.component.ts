import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountsService } from '../../core/accounts.service';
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
  fromAccountId: number | null = null;

  type: 'Havale' | 'EFT' = 'Havale';
  toName = '';
  toIban = 'TR00 0000 0000 0000 1111 2222';
  amount: number | null = null;
  description = '';

  // 2FA
  transferId: number | null = null;
  challengeId: number | null = null;
  otpFromApi = '';
  codeInput = '';

  msg = '';
  error = '';
  loading = false;

  constructor(
    private accSvc: AccountsService,
    private trSvc: TransfersService,
    private router: Router,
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
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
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

    const req =
      this.type === 'Havale'
        ? this.trSvc.initiateHavale(payload)
        : this.trSvc.initiateEft(payload);

    req.subscribe({
      next: (res: any) => {
        this.loading = false;
        this.transferId = res.transferId;
        this.challengeId = res.challengeId;
        this.otpFromApi = res.otpForSandbox; // sandbox
        this.msg = '2FA oluşturuldu. OTP girip Onayla.';
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err?.error || 'Initiate failed';
      },
    });
  };

  confirm = (): void => {
    this.msg = '';
    this.error = '';

    if (!this.challengeId) {
      this.error = 'Doğrulama bulunamadı.';
      return;
    }

    if (!this.codeInput) {
      this.error = 'OTP gir.';
      return;
    }

    this.loading = true;

    this.trSvc
      .confirm2fa({ challengeId: this.challengeId, code: this.codeInput })
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.msg = 'Transfer tamamlandı!';
          this.router.navigateByUrl(`/receipt/${res.transferId}`);
        },
        error: (err: any) => {
          this.loading = false;
          this.error = err?.error || 'Confirm failed';
        },
      });
  };
}
