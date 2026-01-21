import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../src/environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  register(payload: { username: string; password: string; fullName: string, email: string }) {
    return this.http.post(`${this.base}/api/auth/register`, payload);
  }

  login(payload: { username: string; password: string }) {
    return this.http.post<any>(`${this.base}/api/auth/login`, payload);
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
