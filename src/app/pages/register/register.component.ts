import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  customerId = '';
  email = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  showConfirm = false;

  accept = false;

  loading = false;
  error = '';
  msg = '';

  constructor(private router: Router, private auth: AuthService) {}

  submit() {
    this.error = '';
    this.msg = '';

    if (!this.customerId.trim()) {
      this.error = 'Customer ID zorunludur.';
      return;
    }
    if (!this.email.trim()) {
      this.error = 'E-posta zorunludur.';
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.error = 'Geçerli bir e-posta gir.';
      return;
    }
    if (!this.password) {
      this.error = 'Şifre zorunludur.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Şifre en az 6 karakter olmalı.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Şifreler eşleşmiyor.';
      return;
    }
    if (!this.accept) {
      this.error = 'Devam etmek için şartları kabul etmelisin.';
      return;
    }

    this.loading = true;

    // DEMO: API yoksa kayıt olmuş gibi davran
   /* setTimeout(() => {
      this.loading = false;
      this.msg = 'Kayıt başarılı ✅ Şimdi giriş yapabilirsin.';
      this.router.navigateByUrl('/login');
    }, 400);*/

    // API bağlayınca burada AuthService.register(...) çağırırsın


      this.auth
          .register({ username: this.customerId, password: this.password, fullName:   "fullname", email: this.email })
          .pipe(
            timeout(8000), // 8 saniyede cevap gelmezse hata ver
            finalize(() => {
              this.loading = false; // ✅ next/error hangisi olursa olsun kapanır
            })
          )
          .subscribe({
            next: (res: any) => {
              this.msg = 'Kayıt başarılı ✅ Şimdi giriş yapabilirsin.';
              this.router.navigateByUrl('/login');
            },
            error: (err: any) => {
              this.error =
                err?.error?.message ||
                err?.error ||
                err?.message ||
                'Login failed';
            }
          });
  }
}
