import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { errorText } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { AlertsService, Alert } from '../../core/alerts.service';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.scss'],
})
export class AlertsComponent implements OnInit {
  alerts: Alert[] = [];
  loading = false;
  error = '';

  constructor(
        public router: Router,
    private auth: AuthService,
    private alertsService: AlertsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAlerts();
  }

  loadAlerts(): void {
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();
    
    // Set timeout to prevent infinite loading (10 seconds)
    const timeout = setTimeout(() => {
      if (this.loading) {
        this.loading = false;
        this.error = 'Bildirimler yüklenemedi (zaman aşımı). Lütfen sayfayı yenileyin.';
        this.alerts = [];
        this.cdr.detectChanges();
      }
    }, 10000);

    this.alertsService.getAlerts().subscribe({
      next: (data) => {
        clearTimeout(timeout);
        this.alerts = data;
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(timeout);
        this.alerts = [];
        this.loading = false;
        this.error = errorText(err, 'Bildirimler yüklenemedi');
        this.cdr.detectChanges();
      }
    });
  }

  getIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'security': return '🔐';
      case 'transaction': return '💸';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '📢';
    }
  }

  markAsRead(alert: Alert): void {
    this.alertsService.markAsRead(alert.id).subscribe({
      next: () => {
        alert.isRead = true;
      },
      error: (err) => (this.error = errorText(err, 'İşlem yapılamadı'))
    });
  }

  deleteAlert(id: number): void {
    this.alertsService.deleteAlert(id).subscribe({
      next: () => {
        this.alerts = this.alerts.filter(a => a.id !== id);
      },
      error: (err) => (this.error = errorText(err, 'İşlem yapılamadı'))
    });
  }

  clearAll(): void {
    if (confirm('Tüm bildirimleri temizlemek istediğinize emin misiniz?')) {
      this.alertsService.clearAllAlerts().subscribe({
        next: () => {
          this.alerts = [];
        },
        error: (err) => (this.error = errorText(err, 'İşlem yapılamadı'))
      });
    }
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }

  logout(): void {
    this.auth.logout();
  }
}
