import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // ✅ Proxy kullanıyoruz: /api/* çağrıları angular dev-server üzerinden 5210'a gider
  private base = '';

  constructor(private http: HttpClient) {}

  register(payload: { username: string; password: string; fullName: string; email: string }) {
    return this.http.post(`${this.base}/api/Auth/register`, payload);
  }

  login(payload: { username: string; password: string }) {
    return this.http.post<any>(`${this.base}/api/Auth/login`, payload);
  }

  setToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
  }
}
