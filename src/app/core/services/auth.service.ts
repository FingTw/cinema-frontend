import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable, tap, switchMap } from 'rxjs';
import * as forge from 'node-forge';

/**
 * Response từ API login/refresh sau khi Gateway đã bóc token ra Cookie.
 * Body chỉ còn user info, KHÔNG chứa token nữa.
 */
export interface AuthResponse {
  username: string;
  roles: string;
  permissions: string;
  userId: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  public currentUser = signal<string | null>(null);
  public currentUserRole = signal<string | null>(null);
  public currentUserPermissions = signal<string | null>(null);
  public currentUserId = signal<string | null>(null);

  constructor() {
    this.loadUserFromSession();
    this.validateSession();
  }

  private validateSession() {
    if (typeof window !== 'undefined') {
      this.http.get<AuthResponse>(`${this.apiUrl}/me`).subscribe({
        next: (user) => {
          console.log('[Auth] Restored active session from HttpOnly cookie:', user.username);
          this.saveUserToSession(user);
        },
        error: (err) => {
          console.log('[Auth] No active session cookie found or expired.');
          this.clearLocalState();
        }
      });
    }
  }

  private loadUserFromSession() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const savedUser = localStorage.getItem('cinema_user');
      if (savedUser) {
        try {
          const user = JSON.parse(savedUser);
          this.currentUser.set(user.username);
          this.currentUserRole.set(user.roles);
          this.currentUserPermissions.set(user.permissions);
          this.currentUserId.set(user.userId);
        } catch (e) {
          this.clearLocalState();
        }
      }
    }
  }

  /**
   * Lưu thông tin user vào sessionStorage (KHÔNG phải token).
   * sessionStorage tự xóa khi đóng tab, an toàn hơn localStorage.
   */
  private saveUserToSession(response: AuthResponse) {
    this.currentUser.set(response.username);
    this.currentUserRole.set(response.roles);
    this.currentUserPermissions.set(response.permissions);
    this.currentUserId.set(response.userId);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('cinema_user', JSON.stringify({
        username: response.username,
        roles: response.roles,
        permissions: response.permissions,
        userId: response.userId
      }));
    }
  }

  private clearLocalState() {
    this.currentUser.set(null);
    this.currentUserRole.set(null);
    this.currentUserPermissions.set(null);
    this.currentUserId.set(null);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('cinema_user');
    }
  }

  private encryptPassword(password: string, publicKeyPem: string): string {
    try {
      const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
      const encryptedBytes = publicKey.encrypt(password);
      return forge.util.encode64(encryptedBytes);
    } catch (e) {
      console.error('Loi khi ma hoa Password bang RSA:', e);
      throw e;
    }
  }

  hasPermission(permission: string): boolean {
    const permsStr = this.currentUserPermissions();
    if (!permsStr) return false;
    const perms = permsStr.split(',').map(p => p.trim().toUpperCase());
    return perms.includes(permission.toUpperCase());
  }

  /**
   * Đăng nhập — Cookie HttpOnly sẽ được trình duyệt tự động nhận từ Gateway.
   * Body response chỉ chứa thông tin user (không còn token).
   */
  login(credentials: any): Observable<AuthResponse> {
    return this.http.get<{publicKey: string}>(`${this.apiUrl}/public-key`).pipe(
      switchMap(res => {
        const encryptedCredentials = {
          ...credentials,
          password: this.encryptPassword(credentials.password, res.publicKey)
        };
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, encryptedCredentials);
      }),
      tap((response) => {
        this.saveUserToSession(response);
      })
    );
  }

  /**
   * Dang nhap bang Keycloak SSO (Standalone).
   * Goi token endpoint cua Keycloak de doi code lay cap token,
   * sau do gui token ve backend de thiet lap phien lam viec.
   */
  loginSSO(code: string, redirectUri: string): Observable<AuthResponse> {
    const tokenUrl = `${environment.keycloak.issuer}/protocol/openid-connect/token`;
    const body = new URLSearchParams();
    body.set('grant_type', 'authorization_code');
    body.set('client_id', environment.keycloak.clientId);
    body.set('code', code);
    body.set('redirect_uri', redirectUri);

    return this.http.post<any>(tokenUrl, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }).pipe(
      switchMap(tokens => {
        const payload = {
          keycloakToken: tokens.access_token || tokens.id_token,
          keycloakRefreshToken: tokens.refresh_token
        };
        return this.http.post<AuthResponse>(`${this.apiUrl}/sso/token`, payload);
      }),
      tap((response) => {
        this.saveUserToSession(response);
      })
    );
  }

  /**
   * Đăng xuất — Gateway sẽ xóa Cookie (maxAge=0).
   */
  logout() {
    // Gọi API logout, Cookie tự động đính kèm bởi trình duyệt
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      next: () => {},
      error: () => {}
    });
    this.clearLocalState();
  }

  logoutAll() {
    this.http.post(`${this.apiUrl}/logout?global=true`, {}).subscribe({
      next: () => {
        this.redirectToKeycloakLogout();
      },
      error: (err) => {
        console.error('Logout local failed, forcing Keycloak redirect:', err);
        this.redirectToKeycloakLogout();
      }
    });
    this.clearLocalState();
  }

  private redirectToKeycloakLogout() {
    if (typeof window !== 'undefined') {
      const issuer = environment.keycloak.issuer;
      const clientId = environment.keycloak.clientId;
      const redirectUri = window.location.origin + '/login';
      window.location.href = `${issuer}/protocol/openid-connect/logout?client_id=${clientId}&post_logout_redirect_uri=${encodeURIComponent(redirectUri)}`;
    }
  }

  register(userData: any): Observable<any> {
    return this.http.get<{publicKey: string}>(`${this.apiUrl}/public-key`).pipe(
      switchMap(res => {
        const encryptedData = {
          ...userData,
          password: this.encryptPassword(userData.password, res.publicKey)
        };
        return this.http.post(`${this.apiUrl}/register`, encryptedData);
      })
    );
  }

  getPasswordPolicy(): Observable<any> {
    return this.http.get(`${this.apiUrl}/password-policy`);
  }
}
