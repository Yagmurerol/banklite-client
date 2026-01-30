import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

// Tipli model
export interface Receipt {
  receiptNo: string;
  createdAt: string;
  transferId: number;
  contentJson: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReceiptsService {
  private apiUrl = '/api/Transfers';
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

  // Tek bir receipt getir
  getReceipt(transferId: number): Observable<Receipt> {
    return this.http.get<Receipt>(`${this.apiUrl}/${transferId}/receipt`, { headers: this.authHeaders() });
  }
}
