import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private API = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<any>(`${this.API}/auth/login`, {
      email,
      password,
    }).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('user', JSON.stringify(res.user));
      })
    );
  }

  logout() {
    localStorage.clear();
  }

  get token() {
    return localStorage.getItem('access_token');
  }

  get user() {
    // const u = localStorage.getItem('user');
    // return u ? JSON.parse(u) : null;
    const u = localStorage.getItem('user');
    if (!u) return null;

    try {
      return JSON.parse(u);
    } catch {
      // corrupted or invalid JSON, clean up
      localStorage.removeItem('user');
      return null;
    }
  }

  get userEmail(): string | null {
    const token = localStorage.getItem('access_token');
    if (!token) return null;
  
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.email ?? null;
    } catch {
      return null;
    }
  }
  

  isLoggedIn() {
    return !!this.token;
  }
}
