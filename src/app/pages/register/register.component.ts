import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  accept = false;

  showPassword = false;

  loading = false;
  error = '';
  msg = '';

  submit() {
    this.error = '';
    this.msg = '';

    if (!this.firstName || !this.lastName || !this.email || !this.password) {
      this.error = 'Lütfen tüm alanları doldur.';
      return;
    }
    if (!this.email.includes('@')) {
      this.error = 'Geçerli bir e-posta gir.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Şifre en az 6 karakter olmalı.';
      return;
    }
    if (!this.accept) {
      this.error = 'Devam etmek için şartları kabul etmelisin.';
      return;
    }

    this.loading = true;

    // ✅ Buraya senin gerçek register API çağrın gelecek.
    // Örn:
    // this.authSvc.register({ firstName:..., lastName:..., email:..., password:... }).subscribe(...)
    setTimeout(() => {
      this.loading = false;
      this.msg = 'Kayıt başarılı (demo).';
    }, 700);
  }
}
