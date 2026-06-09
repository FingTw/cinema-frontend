import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

export interface LogTrace {
  timestamp: string;
  level: string;
  service: string;
  message: string;
  requestId?: string;
}

export interface LogServiceInfo {
  serviceName: string;
  logFilePath: string;
  fileSize: number;
  lastModified: string;
}

@Injectable({
  providedIn: 'root'
})
export class LogService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/logs`;

  traceLogs(requestId: string): Observable<LogTrace[]> {
    return this.http.get<LogTrace[]>(`${this.apiUrl}/trace/${requestId}`);
  }

  getLogServicesInfo(): Observable<LogServiceInfo[]> {
    return this.http.get<LogServiceInfo[]>(`${this.apiUrl}/services`);
  }

  getRecentLogs(limit: number = 500): Observable<LogTrace[]> {
    return this.http.get<LogTrace[]>(`${this.apiUrl}/recent?limit=${limit}`);
  }
}
