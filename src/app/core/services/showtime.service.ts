import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { ShowtimeDTO, ShowtimeRequest } from '../../features/admin/domain/models/showtime.model';

@Injectable({
  providedIn: 'root'
})
export class ShowtimeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/showtimes`;

  getShowtimes(): Observable<ShowtimeDTO[]> {
    return this.http.get<ShowtimeDTO[]>(this.apiUrl);
  }

  createShowtime(request: ShowtimeRequest): Observable<ShowtimeDTO> {
    return this.http.post<ShowtimeDTO>(this.apiUrl, request);
  }

  cancelShowtime(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/cancel`, {});
  }

  deleteShowtime(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
