import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TransfersService {
  private base = 'https://localhost:7251';
  constructor(private http: HttpClient) {}

  initiateHavale(payload: { fromAccountId: number; toIban: string; amount: number }) {
    return this.http.post<any>(`${this.base}/api/transfers/havale/initiate`, payload);
  }

  initiateEft(payload: { fromAccountId: number; toIban: string; amount: number }) {
    return this.http.post<any>(`${this.base}/api/transfers/eft/initiate`, payload);
  }

  confirm2fa(payload: { challengeId: number; code: string }) {
    return this.http.post<any>(`${this.base}/api/transfers/confirm-2fa`, payload);
  }
}
