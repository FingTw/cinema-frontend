import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminUserRepository } from '../../domain/repositories/admin-user.repository';
import { AdminUser, UserSession } from '../../domain/models/user.model';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminUserService implements AdminUserRepository {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/users`;

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(this.apiUrl);
  }

  getUserSessions(userId: string): Observable<UserSession[]> {
    return this.http.get<UserSession[]>(`${this.apiUrl}/${userId}/sessions`);
  }

  changeRole(userId: string, role: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${userId}/role`, { role: role });
  }

  blockUser(userId: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${userId}/block`, {});
  }

  kickUser(userId: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${userId}/kick`, {});
  }

  getAllPermissions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/permissions`);
  }

  updatePermissions(userId: string, permissions: string[]): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${userId}/permissions`, permissions);
  }
}
