import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

export interface ShowtimeDTO {
  id: string;
  movieId: string;
  movieTitle: string;
  movieDuration: number;
  roomId: string;
  roomName: string;
  cinemaId?: string;
  cinemaName?: string;
  cinemaComplexName?: string;
  startTime: string;
  endTime: string;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class PublicShowtimeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/showtimes`;

  getShowtimesByMovie(movieId: string): Observable<ShowtimeDTO[]> {
    return this.http.get<ShowtimeDTO[]>(`${this.apiUrl}/movie/${movieId}`);
  }
}
