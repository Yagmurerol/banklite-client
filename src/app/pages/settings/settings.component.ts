import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { toDataURL } from 'qrcode';
import { errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit {
  fullName = '';

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  twoFactorPassword = '';
  twoFactorCode = '';
  secret = '';
  qr = '';

  loading = false;
  message = '';
  error = '';

  constructor(public auth: AuthService, public router: Router) {}

  ngOnInit(): void {
    this.fullName = this.auth.user()?.fullName ?? '';
  }

  updateProfile(): void {
    if (this.fullName.trim().length < 2) {
      this.fail('Ad soyad en az 2 karakter olmalı');
      return;
    }
    this.run(this.auth.updateFullName(this.fullName.trim()), 'Bilgiler güncellendi');
  }

  changePassword(): void {
    if (!this.oldPassword || !this.newPassword) {
      this.fail('Şifre alanlarını doldurun');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.fail('Şifreler eşleşmiyor');
      return;
    }
    this.run(
      this.auth.changePassword(this.oldPassword, this.newPassword),
      'Şifre değiştirildi. Diğer cihazlardaki oturumlar kapatıldı.',
      () => (this.oldPassword = this.newPassword = this.confirmPassword = ''),
    );
  }

  startTwoFactor(): void {
    this.run(this.auth.setupTwoFactor(this.twoFactorPassword), '', async (res) => {
      this.twoFactorPassword = '';
      this.secret = res.secret;
      // QR kodu tarayıcıda çizilir; gizli anahtar başka bir siteye gönderilmez
      this.qr = await toDataURL(res.uri, { width: 200, margin: 1 });
    });
  }

  enableTwoFactor(): void {
    this.run(this.auth.enableTwoFactor(this.twoFactorCode), 'İki adımlı doğrulama açıldı', () => this.resetTwoFactor());
  }

  disableTwoFactor(): void {
    this.run(
      this.auth.disableTwoFactor(this.twoFactorPassword, this.twoFactorCode),
      'İki adımlı doğrulama kapatıldı',
      () => this.resetTwoFactor(),
    );
  }

  logout(): void {
    this.auth.logout();
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }

  private resetTwoFactor(): void {
    this.secret = this.qr = this.twoFactorCode = this.twoFactorPassword = '';
    this.auth.load().subscribe();
  }

  private fail(text: string): void {
    this.message = '';
    this.error = text;
  }

  private run<T>(request: Observable<T>, success: string, onDone: (value: T) => unknown = () => {}): void {
    if (this.loading) return;
    this.loading = true;
    this.message = this.error = '';
    request.pipe(finalize(() => (this.loading = false))).subscribe({
      next: (value) => {
        this.message = success;
        onDone(value);
      },
      error: (err) => this.fail(errorText(err, 'İşlem yapılamadı')),
    });
  }
}
