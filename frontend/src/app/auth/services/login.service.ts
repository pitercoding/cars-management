import { User } from '../user';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { Login } from '../login';
import { environment } from '../../../environments/environment';

interface TokenPayload extends JwtPayload {
  id?: number;
  username?: string;
  role?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private http = inject(HttpClient);
  private apiUrl = environment.SERVER + '/api/login';

  login(credentials: Login): Observable<string> {
    return this.http.post<string>(this.apiUrl, credentials, {
      responseType: 'text' as 'json',
    });
  }

  updatePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.put<void>(`${environment.SERVER}/api/users/me/password`, {
      currentPassword,
      password: newPassword,
    });
  }

  addToken(token: string): void {
    localStorage.setItem('token', token);
  }

  removeToken(): void {
    localStorage.removeItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** True only when there is a well-formed token that has not expired yet. */
  isLoggedIn(): boolean {
    const payload = this.decodeToken();
    // `exp` is in seconds; a token without it is not accepted
    return !!payload?.exp && payload.exp * 1000 > Date.now();
  }

  getCurrentUser(): User | null {
    const payload = this.decodeToken();
    if (!payload) return null;

    return {
      id: payload.id,
      username: payload.username,
      role: payload.role,
    } as User;
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === role;
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  /** Decodes the stored token, returning null when there is none or it is malformed. */
  private decodeToken(): TokenPayload | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      return jwtDecode<TokenPayload>(token);
    } catch {
      return null;
    }
  }
}
