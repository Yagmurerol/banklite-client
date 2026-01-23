import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Alert {
  id: number;
  type: 'Security' | 'Transaction' | 'Warning' | 'Info';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AlertsService {
  private apiUrl = '/api/Alerts';

  constructor(private http: HttpClient) {}

  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(this.apiUrl);
  }

  markAsRead(alertId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${alertId}/read`, {});
  }

  deleteAlert(alertId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${alertId}`);
  }

  clearAllAlerts(): Observable<any> {
    return this.http.delete(this.apiUrl);
  }
}
