import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface PublicMovie {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  releaseDate: string;
  posterUrl: string;
  genre: string;
  status: string;
}

/**
 * Service công khai - gọi API không cần xác thực.
 * Dùng cho trang chủ, trang chi tiết phim...
 */
@Injectable({ providedIn: 'root' })
export class PublicMovieService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/movies`;

  getMovies(): Observable<PublicMovie[]> {
    return this.http.get<PublicMovie[]>(this.apiUrl);
  }

  getMovieById(id: string): Observable<PublicMovie> {
    return this.http.get<PublicMovie>(`${this.apiUrl}/${id}`);
  }
}
