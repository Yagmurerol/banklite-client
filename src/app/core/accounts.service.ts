import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type Currency = 'TRY' | 'USD' | 'EUR';

@Injectable({ providedIn: 'root' })
export class AccountsService {
  // Proxy sayesinde relative kullanıyoruz -> /api => https://localhost:7032
  private base = '/api/accounts';

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); // JWT burada saklı
    return new HttpHeaders({
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  // GET /api/accounts/my
  myAccounts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/my`, {
      headers: this.authHeaders()
    });
  }

  // POST /api/accounts  body: { currency: "TRY" | "USD" | "EUR" }
  openAccount(currency: Currency = 'TRY'): Observable<any> {
    return this.http.post<any>(
      this.base,
      { currency }, // ✅ artık currency gönderiyoruz
      { headers: this.authHeaders() }
    );
  }

  // POST /api/accounts/{id}/close
  closeAccount(id: number): Observable<any> {
    return this.http.post<any>(
      `${this.base}/${id}/close`,
      {},
      { headers: this.authHeaders() }
    );
  }

  // Sandbox: bakiye ekleme
  sandboxDeposit(accountId: number, amount: number): Observable<any> {
    return this.http.post<any>(
      `/api/sandbox/deposit?accountId=${accountId}&amount=${amount}`,
      {},
      { headers: this.authHeaders() }
    );
  }
}
