import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs/operators';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    if (this.loading) return;

    this.error = '';
    this.loading = true;

    this.auth
      .login({ username: this.username, password: this.password })
      .pipe(
        timeout(8000), // 8 saniyede cevap gelmezse hata ver
        finalize(() => {
          this.loading = false; // ✅ next/error hangisi olursa olsun kapanır
        })
      )
      .subscribe({
        next: (res: any) => {
          // token alanı farklıysa: res?.token ?? res?.accessToken
          const token = res?.token ?? res?.accessToken;
          if (!token) {
            this.error = 'Token gelmedi (API response kontrol et).';
            return;
          }

          this.auth.setToken(token);
          this.router.navigateByUrl('/accounts');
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
