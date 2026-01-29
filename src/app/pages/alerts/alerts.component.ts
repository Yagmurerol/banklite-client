import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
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
        console.warn('Alert loading timeout after 10s');
        this.loading = false;
        this.error = 'Bildirimler yüklenemedi (zaman aşımı). Lütfen sayfayı yenileyin.';
        this.alerts = [];
        this.cdr.detectChanges();
      }
    }, 10000);

    this.alertsService.getAlerts().subscribe({
      next: (data) => {
        clearTimeout(timeout);
        console.log('Alerts loaded:', data);
        this.alerts = data;
        this.loading = false;
        this.error = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        clearTimeout(timeout);
        console.error('Load alerts error:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        this.alerts = [];
        this.loading = false;
        this.error = `Hata: ${err.status || 'Bilinmiyor'} - ${err.message || err}`;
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
      error: (err) => console.error('Mark as read error:', err)
    });
  }

  deleteAlert(id: number): void {
    this.alertsService.deleteAlert(id).subscribe({
      next: () => {
        this.alerts = this.alerts.filter(a => a.id !== id);
      },
      error: (err) => console.error('Delete alert error:', err)
    });
  }

  clearAll(): void {
    if (confirm('Tüm bildirimleri temizlemek istediğinize emin misiniz?')) {
      this.alertsService.clearAllAlerts().subscribe({
        next: () => {
          this.alerts = [];
        },
        error: (err) => console.error('Clear all alerts error:', err)
      });
    }
  }

  back(): void {
    this.router.navigateByUrl('/accounts');
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
