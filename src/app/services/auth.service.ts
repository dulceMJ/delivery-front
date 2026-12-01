
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthUser {
  _id: string;
  username: string;
  role: 'admin' | 'delivery';
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'authToken';
  private readonly USER_KEY = 'authUser';
  private readonly API_URL = `${environment.apiUrl}/auth/login`;

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.API_URL, {
      username,
      password
    }).pipe(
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

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  setUser(user: AuthUser): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  getUser(): AuthUser | null {
  const user = localStorage.getItem(this.USER_KEY);

  if (!user) return null;

  try {
    return JSON.parse(user) as AuthUser;
  } catch {
    localStorage.removeItem(this.USER_KEY);
    return null;
  }
}

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  isTokenExpired(): boolean {
    const token = this.getToken();

    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return !payload.exp || payload.exp <= Math.floor(Date.now() / 1000);
    } catch {
      return true;
    }
  }

  isAdmin(): boolean {
    return this.getUser()?.role === 'admin';
  }

  isDelivery(): boolean {
    return this.getUser()?.role === 'delivery';
  }

  hasAllPermissions(perms: string[]): boolean {
    const role = this.getUser()?.role;
    return !!role && perms.includes(role);
  }
}
