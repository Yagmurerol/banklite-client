import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export type Currency = 'TRY' | 'USD' | 'EUR' | 'GBP';

export interface ApiAccount {
  id: number;
  name: string;
  iban: string;
  currency: Currency;
  balance: number;
  isClosed: boolean;
  isActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class AccountsService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/Accounts';

  myAccounts(): Observable<ApiAccount[]> {
    return this.http
      .get<Omit<ApiAccount, 'isActive'>[]>(this.base)
      .pipe(map((list) => list.map((a) => ({ ...a, isActive: !a.isClosed }))));
  }

  openAccount(currency: Currency, name: string, initialDeposit = 0): Observable<ApiAccount> {
    return this.http
      .post<Omit<ApiAccount, 'isActive'>>(this.base, {
        currency,
        name: name.trim() || `Vadesiz ${currency}`,
        initialDeposit,
      })
      .pipe(map((a) => ({ ...a, isActive: !a.isClosed })));
  }

  closeAccount(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/close`, {});
  }
}
