// src/app/features/cinema/services/cinema.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';

// Interface này tương đương với DTO bên Spring Boot
export interface CinemaResponse {
  id: string;
  name: string;
  location: string;
}

@Injectable({
  providedIn: 'root',
})
export class CinemaService {
  private http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/cinemas`;

  getCinemas(): Observable<CinemaResponse[]> {
    // Interceptor sẽ tự động lo việc gắn Token, bạn chỉ việc gọi GET thôi
    return this.http.get<CinemaResponse[]>(this.endpoint);
  }
}
