import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { errorCode, errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';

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
  code = '';
  needsCode = false;

  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    if (this.loading) return;
    this.error = '';

    if (!this.username.trim() || !this.password) {
      this.error = 'Kullanıcı adı ve şifre zorunlu';
      return;
    }

    this.loading = true;
    this.auth
      .login(this.username.trim(), this.password, this.code)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.password = '';
          this.router.navigateByUrl('/accounts');
        },
        error: (err) => {
          this.needsCode = this.needsCode || errorCode(err) === 'otp_required';
          this.code = '';
          this.error = errorText(err, 'Giriş başarısız');
        },
      });
  }
}
