import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface TransferRequest {
  fromAccountId: number;
  toIban: string;
  amount: number;
  description: string | null;
}

@Injectable({ providedIn: 'root' })
export class TransfersService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/Transfers';

  /** Aynı anahtarla tekrar gönderilen istek ikinci bir transfer oluşturmaz. */
  initiate(req: TransferRequest, idempotencyKey: string) {
    return this.http.post<{ transferId: number; otpRequired: boolean; status: string }>(
      `${this.base}/initiate`,
      req,
      { headers: { 'X-Idempotency-Key': idempotencyKey } },
    );
  }

  confirm(transferId: number, otpCode?: string) {
    return this.http.post<{ transferId: number; status: string }>(
      `${this.base}/${transferId}/confirm`,
      { otpCode: otpCode || null },
    );
  }

  list(): Observable<any[]> {
    return this.http.get<any[]>(this.base);
  }
}
