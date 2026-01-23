import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, catchError, throwError } from 'rxjs';

export interface Beneficiary {
  id: number;
  name: string;
  iban: string;
  bankName: string;
}

export interface AddBeneficiaryRequest {
  name: string;
  iban: string;
  bankName: string;
}

@Injectable({ providedIn: 'root' })
export class BeneficiariesService {
  private readonly base = '/api/Beneficiaries';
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

  list(): Observable<Beneficiary[]> {
    return this.http
      .get<Beneficiary[]>(this.base, { headers: this.authHeaders() })
      .pipe(catchError((e) => this.handleError(e)));
  }

  add(req: AddBeneficiaryRequest): Observable<Beneficiary> {
    return this.http
      .post<Beneficiary>(this.base, req, { headers: this.authHeaders() })
      .pipe(catchError((e) => this.handleError(e)));
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.base}/${id}`, { headers: this.authHeaders() })
      .pipe(catchError((e) => this.handleError(e)));
  }
}
