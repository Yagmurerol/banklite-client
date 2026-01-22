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
  username = '';
  password = '';
  confirm = '';

  loading = false;
  error = '';

  constructor(private router: Router) {}

  submit() {
    if (this.loading) return;

    this.error = '';
    this.loading = true;

    if (!this.username || !this.password || !this.confirm) {
      this.error = 'Tüm alanlar zorunlu';
      this.loading = false;
      return;
    }

    if (this.password !== this.confirm) {
      this.error = 'Şifreler eşleşmiyor';
      this.loading = false;
      return;
    }

    // ✅ Şimdilik API yok — çalıştığını görmek için yönlendiriyoruz
    this.loading = false;
    this.router.navigateByUrl('/login');
  }
}
