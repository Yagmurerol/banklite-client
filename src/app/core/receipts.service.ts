import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// Tipli model
export interface Receipt {
  id: number;
  fromAccount: string;
  toAccount: string;
  amount: number;
  description: string;
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReceiptsService {

  // BURASI DEĞİŞTİ
  private apiUrl = `${environment.apiBaseUrl}/api/receipts`;

  constructor(private http: HttpClient) {}

  // Tek bir receipt getir
  getReceipt(transferId: number): Observable<Receipt> {
    return this.http.get<Receipt>(`${this.apiUrl}/${transferId}`);
  }

  // Tüm receipt'leri getir
  getAllReceipts(): Observable<Receipt[]> {
    return this.http.get<Receipt[]>(this.apiUrl);
  }
}
