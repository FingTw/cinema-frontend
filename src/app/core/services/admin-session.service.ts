import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthSession } from '@common/models/user.model';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminSessionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/sessions`;

  getActiveSessions(): Observable<AuthSession[]> {
    return this.http.get<AuthSession[]>(this.apiUrl);
  }

  terminateSession(sessionId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sessionId}`);
  }

  terminateAllOtherSessions(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/all-others`);
  }

  getAllSessions(): Observable<AuthSession[]> {
    return this.http.get<AuthSession[]>(this.apiUrl);
  }

  revokeSession(sessionId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sessionId}`);
  }
}
