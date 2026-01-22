import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service'; // path farklıysa düzelt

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

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    if (this.loading) return;

    this.error = '';
    this.msg = '';

    const username = (this.customerId ?? '').trim();
    const email = (this.email ?? '').trim();
    const password = this.password ?? '';
    const confirm = this.confirmPassword ?? '';

    if (!username || !email || !password || !confirm) {
      this.error = 'Tüm alanlar zorunlu';
      return;
    }

    if (password !== confirm) {
      this.error = 'Şifreler eşleşmiyor';
      return;
    }

    if (!this.accept) {
      this.error = 'Şartları kabul etmelisin';
      return;
    }

    this.loading = true;

    this.auth
      .register({
        username,
        password,
        fullName: username, // ekranda yok; şimdilik aynı kalsın
        email,
      })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.msg = 'Kayıt başarılı. Giriş yapabilirsin.';
          // İstersen direkt login sayfasına at:
          this.router.navigateByUrl('/login');
        },
        error: (err) => {
          // backend bazen plain text döndürüyor
          this.error = typeof err === 'string' ? err : 'Kayıt başarısız';
        },
      });
  }
}
