import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap } from 'rxjs';

export interface User {
  username: string;
  fullName: string;
  twoFactorEnabled: boolean;
}

/**
 * Oturum, sunucunun yazdığı HttpOnly çerezde durur. Buradaki kod çerezi okuyamaz;
 * token tarayıcı deposuna hiçbir zaman yazılmaz.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = '/api/Auth';

  readonly user = signal<User | null>(null);

  login(username: string, password: string, code?: string): Observable<User> {
    return this.http
      .post<User>(`${this.base}/login`, { username, password, code: code || null })
      .pipe(tap((u) => this.user.set(u)));
  }

  register(username: string, password: string, fullName: string): Observable<User> {
    return this.http
      .post<User>(`${this.base}/register`, { username, password, fullName })
      .pipe(tap((u) => this.user.set(u)));
  }

  load(): Observable<User> {
    return this.http.get<User>(`${this.base}/me`).pipe(tap((u) => this.user.set(u)));
  }

  isSignedIn(): Observable<boolean> {
    if (this.user()) return of(true);
    return this.load().pipe(map(() => true), catchError(() => of(false)));
  }

  updateFullName(fullName: string): Observable<User> {
    return this.http.put<User>(`${this.base}/me`, { fullName }).pipe(tap((u) => this.user.set(u)));
  }

  changePassword(oldPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.base}/change-password`, { oldPassword, newPassword });
  }

  setupTwoFactor(password: string): Observable<{ secret: string; uri: string }> {
    return this.http.post<{ secret: string; uri: string }>(`${this.base}/2fa/setup`, { password });
  }

  enableTwoFactor(code: string): Observable<void> {
    return this.http.post<void>(`${this.base}/2fa/enable`, { code });
  }

  disableTwoFactor(password: string, code: string): Observable<void> {
    return this.http.post<void>(`${this.base}/2fa/disable`, { password, code });
  }

  /** Sunucudaki oturumu da kapatır; tüm cihazlardan çıkılır. */
  logout(): void {
    const done = () => {
      this.user.set(null);
      this.router.navigateByUrl('/login');
    };
    this.http.post<void>(`${this.base}/logout`, {}).subscribe({ next: done, error: done });
  }
}
