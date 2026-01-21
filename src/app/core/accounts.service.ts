import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';



@Injectable({ providedIn: 'root' })
export class AccountsService {
  private base = 'https://localhost:7032';
  constructor(private http: HttpClient) {}

  myAccounts() {
    return this.http.get<any[]>(`${this.base}/api/accounts/my`);
  }

  openAccount() {
    return this.http.post<any>(`${this.base}/api/accounts`, {});
  }

  closeAccount(id: number) {
    return this.http.post(`${this.base}/api/accounts/${id}/close`, {});
  }

  sandboxDeposit(accountId: number, amount: number) {
    return this.http.post<any>(
      `${this.base}/api/sandbox/deposit?accountId=${accountId}&amount=${amount}`,
      {}
    );
  }
}
