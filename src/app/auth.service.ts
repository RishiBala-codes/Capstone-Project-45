
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api';
  isLoggedIn = signal(false);

  constructor() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    this.isLoggedIn.set(!!token);
  }

  login(credentials: {email: string, password: string}) {
    return this.http.post<{token: string, user: any}>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        localStorage.setItem('token', response.token);
        this.isLoggedIn.set(true);
      }),
      map(response => response.token),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }

  register(credentials: {name: string, email: string, password: string, role: string}) {
    return this.http.post<{token: string, user: any}>(`${this.apiUrl}/auth/register`, credentials).pipe(
      tap((response) => {
        localStorage.setItem('token', response.token);
        this.isLoggedIn.set(true);
      }),
      map(response => response.token),
      catchError(error => {
        console.error('Registration error:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.isLoggedIn.set(false);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getRole(): string | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role;
    } catch (e) {
      return null;
    }
  }

  getUserId(): number | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId;
    } catch (e) {
      return null;
    }
  }
}
