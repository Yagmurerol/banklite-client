import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // ✅ Proxy kullanıyoruz: /api/* çağrıları angular dev-server üzerinden 5210'a gider
  private base = '';

  constructor(private http: HttpClient) {}

  register(payload: { username: string; password: string; fullName: string; email: string }) {
    return this.http.post<any>(`${this.base}/api/Auth/register`, payload).pipe(
      tap((res) => {
        if (res?.token) {
          this.setToken(res.token);
          if (res.username) localStorage.setItem('username', res.username);
          if (res.fullName) localStorage.setItem('fullName', res.fullName);
        }
      }),
      map((res) => res)
    );
  }

  login(payload: { username: string; password: string }) {
    return this.http.post<any>(`${this.base}/api/Auth/login`, payload).pipe(
      tap((res) => {
        if (res?.token) {
          this.setToken(res.token);
          if (res.username) localStorage.setItem('username', res.username);
          if (res.fullName) localStorage.setItem('fullName', res.fullName);
        }
      }),
      map((res) => res)
    );
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }


  changePassword(oldPassword: string, newPassword: string) {
    return this.http.post<any>(`${this.base}/api/Auth/change-password`, { oldPassword, newPassword });
  }

  logout() {
    localStorage.removeItem('token');
  }
}

