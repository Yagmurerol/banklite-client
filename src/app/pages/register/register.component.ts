import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  customerId = '';
  fullName = '';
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
    const fullName = this.fullName.trim();
    const password = this.password ?? '';
    const confirm = this.confirmPassword ?? '';

    if (!username || !fullName || !password || !confirm) {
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
      .register(username, password, fullName)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.router.navigateByUrl('/accounts');
        },
        error: (err) => {
          this.error = errorText(err, 'Kayıt başarısız');
        },
      });
  }
}
