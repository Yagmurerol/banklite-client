import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Beneficiary {
  id: number;
  name: string;
  iban: string;
  bankName: string;
}

@Injectable({ providedIn: 'root' })
export class BeneficiariesService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/Beneficiaries';

  list(): Observable<Beneficiary[]> {
    return this.http.get<Beneficiary[]>(this.base);
  }

  add(req: Omit<Beneficiary, 'id'>): Observable<Beneficiary> {
    return this.http.post<Beneficiary>(this.base, req);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
