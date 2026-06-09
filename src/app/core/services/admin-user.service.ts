import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminUserRepository } from '@core/services/admin-user.repository';
import { AdminUser, UserSession } from '@common/models/user.model';
import { environment } from '@environments/environment';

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

  updatePermissions(userId: string, permissions: string[]): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${userId}/permissions`, permissions);
  }

  getRoles(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/admin/roles`);
  }

  createRole(name: string, permissions: string[]): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/admin/roles`, { name, permissions });
  }

  deleteRole(roleId: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/roles/${roleId}`);
  }
}
