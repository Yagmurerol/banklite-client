import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {
  email = '';
  loading = false;
  error = '';
  success = '';

  submit() {
    this.error = '';
    this.success = '';

    const v = (this.email || '').trim();

    if (!v) {
      this.error = 'E-posta alanı zorunlu.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      this.error = 'Geçerli bir e-posta gir.';
      return;
    }

    this.loading = true;

    // demo: normalde API çağrısı
    setTimeout(() => {
      this.loading = false;
      this.success = 'Eğer bu e-posta kayıtlıysa, sıfırlama bağlantısı gönderildi.';
    }, 700);
  }
}
