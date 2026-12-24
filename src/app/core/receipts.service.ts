import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Receipt {
  receiptNo: string;
  createdAt: string;
  transferId: number;
  contentJson: string;
}

@Injectable({ providedIn: 'root' })
export class ReceiptsService {
  private readonly http = inject(HttpClient);

  getReceipt(transferId: number): Observable<Receipt> {
    return this.http.get<Receipt>(`/api/Transfers/${transferId}/receipt`);
  }
}
