import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class TransfersService {
  private base = '/api/Transfers';
  private platformId = inject(PLATFORM_ID);
  
  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }

  private getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  initiateHavale(payload: { fromAccountId: number; toIban: string; amount: number }) {
    return this.http.post<any>(`${this.base}/initiate`, payload, { headers: this.authHeaders() });
  }

  initiateEft(payload: { fromAccountId: number; toIban: string; amount: number }) {
    return this.http.post<any>(`${this.base}/initiate`, payload, { headers: this.authHeaders() });
  }

  confirm2fa(payload: { transferId: number; otpCode?: string }) {
    return this.http.post<any>(`${this.base}/${payload.transferId}/confirm`, 
      { otpCode: payload.otpCode ?? null }, 
      { headers: this.authHeaders() }
    );
  }

  list() {
    return this.http.get<any[]>(this.base, { headers: this.authHeaders() });
  }
}
