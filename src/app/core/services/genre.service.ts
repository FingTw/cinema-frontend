import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { Genre } from '@core/models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class GenreService {
  private http = inject(HttpClient);
  private adminUrl = `${environment.apiUrl}/admin/genres`;
  private publicUrl = `${environment.apiUrl}/genres`;

  // Admin CRUD APIs
  getAdminGenres(): Observable<Genre[]> {
    return this.http.get<Genre[]>(this.adminUrl);
  }

  createGenre(genre: Genre): Observable<Genre> {
    return this.http.post<Genre>(this.adminUrl, genre);
  }

  updateGenre(id: string, genre: Genre): Observable<Genre> {
    return this.http.put<Genre>(`${this.adminUrl}/${id}`, genre);
  }

  deleteGenre(id: string): Observable<any> {
    return this.http.delete(`${this.adminUrl}/${id}`);
  }

  // Public/Client APIs
  getPublicGenres(): Observable<Genre[]> {
    return this.http.get<Genre[]>(this.publicUrl);
  }
}
