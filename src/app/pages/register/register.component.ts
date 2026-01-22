import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  customerId = '';
  email = '';
  password = '';
  confirmPassword = '';

  accept = false;

  showPassword = false;
  showConfirm = false;

  loading = false;
  error = '';
  msg = '';

  constructor(private router: Router) {}

  submit() {
    if (this.loading) return;

    this.error = '';
    this.msg = '';
    this.loading = true;

    const customerId = (this.customerId ?? '').trim();
    const email = (this.email ?? '').trim();
    const password = this.password ?? '';
    const confirm = this.confirmPassword ?? '';

    // 1) basic validations
    if (!customerId || !email || !password || !confirm) {
      this.loading = false;
      this.error = 'Tüm alanlar zorunlu.';
      return;
    }

    // 2) customer id length / numeric (isteğe bağlı)
    if (customerId.length < 3) {
      this.loading = false;
      this.error = 'Customer ID çok kısa.';
      return;
    }

    // 3) email format (hafif kontrol)
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      this.loading = false;
      this.error = 'Email formatı geçersiz.';
      return;
    }

    // 4) password match
    if (password !== confirm) {
      this.loading = false;
      this.error = 'Şifreler eşleşmiyor.';
      return;
    }

    // 5) accept terms
    if (!this.accept) {
      this.loading = false;
      this.error = 'Devam etmek için şartları kabul etmelisin.';
      return;
    }

    // ✅ ŞİMDİLİK (API bağlamadan) çalıştığını test edelim:
    this.loading = false;
    this.msg = 'Kayıt başarılı! Giriş sayfasına yönlendiriliyorsun...';

    // küçük bir gecikme istersen (opsiyonel) direkt de gidebilirsin
    setTimeout(() => this.router.navigateByUrl('/login'), 600);

    /**
     * 🔌 API bağlayınca burayı değiştiriyoruz:
     * this.auth.register({ customerId, email, password }).subscribe({
     *   next: _ => { this.router.navigateByUrl('/login'); },
     *   error: err => { this.error = err?.error?.message ?? 'Kayıt başarısız'; }
     * }).add(() => this.loading = false);
     */
  }
}
