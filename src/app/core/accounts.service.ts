import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError, map } from 'rxjs';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Currency = 'TRY' | 'USD' | 'EUR';

// API'nin gerçek modeli
export type ApiAccount = {
  id: number;
  userId: number;
  currency: Currency;
  balance: number;
  iban: string;
  isClosed: boolean;
  isActive: boolean;
  name?: string;
  createdAt?: string;
};

// ✅ UI'da kullandığımız sade model (isActive var)
export type Account = {
  id: number;
  currency: Currency;
  balance: number;
  iban: string;
  isActive: boolean;
  name?: string; // UI için (opsiyonel)
};

@Injectable({ providedIn: 'root' })
export class AccountsService {
  private readonly base = '/api/Accounts';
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

  private handleError(err: unknown) {
    if (err instanceof HttpErrorResponse) {
      const msg =
        (typeof err.error === 'string' && err.error) ||
        err.error?.message ||
        err.message ||
        'Request failed';
      return throwError(() => msg);
    }
    return throwError(() => 'Request failed');
  }

  // ✅ API'den ApiAccount[] döner
  myAccounts(): Observable<ApiAccount[]> {
    return this.http
      .get<any[]>(`${this.base}`)
      .pipe(
        map(accounts => accounts.map((acc, index) => ({
          ...acc,
          isActive: !acc.isClosed,
          name: acc.name || `${acc.currency} Hesabı ${index + 1}`
        }))),
        catchError((e) => this.handleError(e))
      );
  }

  // ✅ API'den ApiAccount döner
  openAccount(currency: Currency = 'TRY', name?: string, initialDeposit = 0): Observable<ApiAccount> {
    const payload = {
      currency,
      name: name?.trim() || '',
      initialDeposit
    };

    return this.http
      .post<any>(this.base, payload)
      .pipe(
        map(acc => ({
          ...acc,
          isActive: !acc.isClosed,
          name: acc.name || payload.name || `${acc.currency} Hesabı`
        })),
        catchError((e) => this.handleError(e))
      );
  }

  closeAccount(id: number): Observable<void> {
    return this.http
      .post<void>(`${this.base}/${id}/close`, {})
      .pipe(catchError((e) => this.handleError(e)));
  }

  sandboxDeposit(accountId: number, amount: number): Observable<void> {
    const params = new HttpParams()
      .set('accountId', String(accountId))
      .set('amount', String(amount));

    return this.http
      .post<void>('/api/sandbox/deposit', {}, { params })
      .pipe(catchError((e) => this.handleError(e)));
  }

  // ✅ SEED VERİ EKLE (demo veri)
  seed(): Observable<any> {
    return this.http
      .post<any>('/api/sandbox/seed', {})
      .pipe(catchError((e) => this.handleError(e)));
  }
}
