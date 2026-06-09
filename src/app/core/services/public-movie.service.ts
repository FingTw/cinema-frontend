import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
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

export interface HomeOverview {
  movies: PublicMovie[];
  topMovies: PublicMovie[];
  featuredMovie: PublicMovie | null;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  displayOrder: number;
  createdAt: string;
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

  getHomeOverview(): Observable<HomeOverview> {
    // Gateway endpoint
    return this.http.get<HomeOverview>(`${environment.apiUrl}/home-overview`);
  }

  getBanners(): Observable<Banner[]> {
    return this.http.get<Banner[]>(`${this.apiUrl}/banners`);
  }

  getMovieById(id: string): Observable<PublicMovie> {
    return this.http.get<PublicMovie>(`${this.apiUrl}/${id}`);
  }
}
