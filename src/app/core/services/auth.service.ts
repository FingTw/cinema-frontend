import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable, tap, switchMap } from 'rxjs';
import * as forge from 'node-forge';
import { StorageService } from '@core/services/storage.service';

export interface AuthResponse {
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private storageService = inject(StorageService);
  private apiUrl = `${environment.apiUrl}/auth`;

  public currentUser = signal<string | null>(null);
  public currentUserRole = signal<string | null>(null);
  public currentUserId = signal<string | null>(null);

  constructor() {
    this.loadUserFromToken();
    this.validateSession();
  }

  private validateSession() {
    const token = this.storageService.getItem('access_token');
    if (token) {
      this.http.get(`${this.apiUrl}/me`).subscribe({
        error: (err) => {
          if (err.status === 401) {
            console.warn('Session is invalid or blacklisted, logging out...');
            this.logout();
          }
        }
      });
    }
  }

  private loadUserFromToken() {
    const token = this.storageService.getItem('access_token');
    if (token) {
      try {
        const payload = token.split('.')[1];
        const decoded = JSON.parse(atob(payload));
        this.currentUser.set(decoded.sub);
        this.currentUserRole.set(decoded.roles); 
        this.currentUserId.set(decoded.userId); // Extract userId from JWT
      } catch (e) {
        this.currentUser.set(null);
        this.currentUserRole.set(null);
        this.currentUserId.set(null);
      }
    } else {
      this.currentUser.set(null);
      this.currentUserRole.set(null);
      this.currentUserId.set(null);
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
        this.storageService.setItem('access_token', response.token);
        this.loadUserFromToken();
      })
    );
  }

  logout() {
    const token = this.storageService.getItem('access_token');
    if (token) {
      // Báo cho backend biết để đưa token vào Blacklist
      this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
        next: () => {},
        error: () => {}
      });
      this.storageService.removeItem('access_token');
    }
    this.currentUser.set(null);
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
