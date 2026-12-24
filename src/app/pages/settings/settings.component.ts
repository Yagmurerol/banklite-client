import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit {
  user: any = null;
  loading = false;
  message = '';
  error = '';

  // Form fields
  fullName = '';
  email = '';
  phone = '';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  constructor(
    private authService: AuthService,
        public router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
  }

  loadUserInfo(): void {
    const storedUsername = localStorage.getItem('username') || '';
    const storedFullName = localStorage.getItem('fullName') || '';
    const storedEmail = localStorage.getItem('email') || '';
    const storedPhone = localStorage.getItem('phone') || '';

    this.user = {
      username: storedUsername,
      fullName: storedFullName,
      email: storedEmail,
      phone: storedPhone,
    };

    // Varsayılan olarak depodaki değerleri forma yaz, boşsa kullanıcı doldursun
    this.fullName = storedFullName;
    this.email = storedEmail;
    this.phone = storedPhone;
  }

  // BİLİNÇLİ GÜVENLİK AÇIĞI: Eski şifre kontrolü yok!
  updateProfile(): void {
    this.message = '';
    this.error = '';

    if (!this.fullName || !this.email || !this.phone) {
      this.error = 'Tüm alanları doldurun';
      return;
    }

    this.loading = true;
    this.message = '';
    this.error = '';

    const timeout = setTimeout(() => {
      this.loading = false;
      this.error = 'İşlem zaman aşımına uğradı. Lütfen tekrar deneyin.';
    }, 15000); // 15 saniye timeout

    // Mock API call - BİLİNÇLİ AÇIK: Doğrulama yok
    setTimeout(() => {
      clearTimeout(timeout);
      this.user.fullName = this.fullName;
      this.user.email = this.email;
      this.user.phone = this.phone;

      // LocalStorage'a yaz (mock)
      localStorage.setItem('fullName', this.fullName);
      localStorage.setItem('email', this.email);
      localStorage.setItem('phone', this.phone);
      
      this.loading = false;
      this.message = '✅ Bilgiler güncellendi (Doğrulama yapılmadı - Güvenlik açığı!)';
      
      setTimeout(() => this.message = '', 3000);
    }, 1000);
  }

  changePassword(): void {
    this.message = '';
    this.error = '';

    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.error = 'Şifre alanlarını doldurun';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.error = 'Şifreler eşleşmiyor';
      return;
    }

    if (this.newPassword.length < 10) {
      this.error = 'Şifre en az 10 karakter olmalı';
      return;
    }

    // Confirmation dialog
    if (!window.confirm('Şifreyi değiştirmek istediğinizden emin misiniz?')) {
      return;
    }

    this.loading = true;

    const timeout = setTimeout(() => {
      this.loading = false;
      this.error = 'İşlem zaman aşımına uğradı. Lütfen tekrar deneyin.';
    }, 15000); // 15 saniye timeout

    // ✅ Gerçek API çağrısı - Backend'e POST /api/auth/change-password
    this.authService.changePassword(this.oldPassword, this.newPassword).subscribe({
      next: (res) => {
        clearTimeout(timeout);
        this.loading = false;
        this.message = 'Şifre başarıyla değiştirildi';
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        setTimeout(() => this.message = '', 4000);
      },
      error: (err) => {
        clearTimeout(timeout);
        this.loading = false;
        // API düz metin, { error, details } veya doğrulama hatası döndürebilir
        const e = err.error;
        this.error =
          (typeof e === 'string' && e) ||
          (Array.isArray(e?.details) && e.details.join(' ')) ||
          e?.error ||
          'Şifre değiştirilemedi';
      }
    });
  }

  deleteAccount(): void {
    const confirm = window.confirm(
      'HESABINIZİ SİLMEK İSTEDİĞİNİZE EMİN MİSİNİZ?\n\n' +
      'Bu işlem geri alınamaz. Tüm verileriniz silinecektir.'
    );

    if (!confirm) return;

    const doubleConfirm = window.confirm(
      'SON UYARI!\n\nGerçekten hesabınızı silmek istiyor musunuz?'
    );

    if (!doubleConfirm) return;

    this.loading = true;

    // Mock deletion
    setTimeout(() => {
      alert('Hesabınız silindi. Giriş ekranına yönlendiriliyorsunuz...');
      localStorage.removeItem('token');
      this.router.navigateByUrl('/login');
    }, 1500);
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigateByUrl('/login');
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }
}
