import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service'; // path sende farklıysa düzelt

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  username = '';
  password = '';

  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    if (this.loading) return;

    this.error = '';
    this.loading = true;

    const u = (this.username ?? '').trim();
    const p = this.password ?? '';

    if (!u || !p) {
      this.loading = false;
      this.error = 'Customer ID ve şifre zorunlu';
      return;
    }

    this.auth
      .login({ username: u, password: p })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          // AuthService login() içinde token localStorage'a yazılıyor
          this.router.navigateByUrl('/accounts');
        },
        error: (err) => {
          this.error = typeof err === 'string' ? err : 'Giriş başarısız';
        },
      });
  }
}
