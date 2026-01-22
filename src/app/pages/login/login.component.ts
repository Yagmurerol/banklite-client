import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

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

  constructor(private router: Router) {}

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

    // ✅ Şimdilik sadece yönlendirme testi:
    // (API bağlayınca burası subscribe içinde olacak)
    this.loading = false;
    this.router.navigateByUrl('/accounts');
  }
}
