import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { AccountsService, ApiAccount } from '../../core/accounts.service';
import { errorCode, errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { BeneficiariesService, Beneficiary } from '../../core/beneficiaries.service';
import { TransferRequest, TransfersService } from '../../core/transfers.service';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transfer.component.html',
  styleUrls: ['./transfer.component.scss'],
})
export class TransferComponent {
  accounts: ApiAccount[] = [];
  beneficiaries: Beneficiary[] = [];
  fromAccountId: number | null = null;

  type: 'Havale' | 'EFT' = 'Havale';
  toIban = '';
  amount: number | null = null;
  description = '';

  transferId: number | null = null;
  needsCode = false;
  needsTwoFactorSetup = false;
  codeInput = '';
  completed = false;

  error = '';
  loading = false;

  // İstek yanıtsız kalırsa aynı bilgilerle tekrar denemek ikinci bir transfer açmaz
  private idempotencyKey = '';
  private lastRequest = '';

  constructor(
    private accSvc: AccountsService,
    private benSvc: BeneficiariesService,
    private trSvc: TransfersService,
    private auth: AuthService,
    public router: Router,
    private route: ActivatedRoute,
  ) {
    this.type = this.route.snapshot.queryParamMap.get('type')?.toLowerCase() === 'eft' ? 'EFT' : 'Havale';

    this.accSvc.myAccounts().subscribe({
      next: (res) => {
        this.accounts = res.filter((a) => a.isActive);
        this.fromAccountId = this.accounts[0]?.id ?? null;
      },
      error: (err) => (this.error = errorText(err, 'Hesaplar yüklenemedi')),
    });
    this.benSvc.list().subscribe({ next: (res) => (this.beneficiaries = res), error: () => {} });
  }

  get currency(): string {
    return this.accounts.find((a) => a.id === this.fromAccountId)?.currency ?? '';
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }

  selectBeneficiary(ben: Beneficiary): void {
    this.toIban = ben.iban;
  }

  fillAllBalance(): void {
    this.amount = this.accounts.find((a) => a.id === this.fromAccountId)?.balance ?? this.amount;
  }

  initiate(): void {
    if (this.loading) return;
    this.error = '';

    if (!this.fromAccountId) {
      this.error = 'Gönderen hesap seç.';
      return;
    }
    const toIban = this.toIban.replace(/\s/g, '').toUpperCase();
    if (!/^TR\d{24}$/.test(toIban)) {
      this.error = 'IBAN, TR ve 24 rakamdan oluşmalı.';
      return;
    }
    if (!this.amount || this.amount <= 0) {
      this.error = 'Tutar gir.';
      return;
    }

    const request: TransferRequest = {
      fromAccountId: this.fromAccountId,
      toIban,
      amount: this.amount,
      description: this.description.trim() || null,
    };
    const fingerprint = JSON.stringify(request);
    if (fingerprint !== this.lastRequest) {
      this.lastRequest = fingerprint;
      this.idempotencyKey = crypto.randomUUID();
    }

    this.loading = true;
    this.trSvc
      .initiate(request, this.idempotencyKey)
      .pipe(timeout(15000), finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => {
          this.transferId = res.transferId;
          this.needsCode = res.otpRequired;
          this.codeInput = '';
        },
        error: (err) => (this.error = errorText(err, 'Transfer başlatılamadı')),
      });
  }

  confirm(): void {
    if (this.loading || !this.transferId) return;
    this.error = '';
    if (this.needsCode && !/^\d{6}$/.test(this.codeInput)) {
      this.error = 'Doğrulama uygulamanızdaki 6 haneli kodu girin.';
      return;
    }

    this.loading = true;
    this.trSvc
      .confirm(this.transferId, this.codeInput)
      .pipe(timeout(15000), finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.completed = true;
          this.lastRequest = '';
        },
        error: (err) => {
          this.codeInput = '';
          this.needsCode = this.needsCode || errorCode(err) === 'otp_required';
          this.needsTwoFactorSetup = errorCode(err) === '2fa_setup_required';
          this.error = errorText(err, 'Onay sonucu alınamadı. Hesap hareketlerinizi kontrol edin.');
        },
      });
  }

  cancel(): void {
    this.transferId = null;
    this.needsCode = false;
    this.needsTwoFactorSetup = false;
    this.codeInput = '';
    this.error = '';
    this.lastRequest = '';
  }

  logout(): void {
    this.auth.logout();
  }
}
