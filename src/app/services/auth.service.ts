import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'authToken';
  private readonly USER_KEY = 'authUser';
  private readonly API_URL = 'http://localhost:4000/api/auth/login';

  constructor(private http: HttpClient) {}

  
  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(this.API_URL, { username, password }).pipe(
      tap((res) => {
        if (res.token && res.user) {
          this.setToken(res.token);
          this.setUser(res.user);
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setToken(token: string) {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  setUser(user: any) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  getUser() {
    const user = localStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) : null;
  }


  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) return true;

    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  }

  isAdmin(): boolean {
    const user = this.getUser();
    return user?.role === 'admin';
  }

  isDelivery(): boolean {
    const user = this.getUser();
    return user?.role === 'delivery';
  }

  hasAllPermissions(perms: string[]): boolean {
    const role = this.getUser()?.role;
    return perms.includes(role);
  }

  refreshToken() {
    return throwError(() => new Error('No hay refresh token implementado'));
  }
}
