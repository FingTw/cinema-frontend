import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Room, Seat } from '../../features/admin/domain/models/facility.model';

@Injectable({
  providedIn: 'root'
})
export class FacilityService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/facilities`;

  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/rooms`);
  }

  createRoom(name: string, gridRows: number, gridCols: number, seats: Seat[]): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms`, { name, gridRows, gridCols, seats });
  }

  deleteRoom(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rooms/${id}`);
  }

  getSeatsByRoom(roomId: string): Observable<Seat[]> {
    return this.http.get<Seat[]>(`${this.apiUrl}/rooms/${roomId}/seats`);
  }

  updateSeat(seatId: string, type: string, status: string): Observable<Seat> {
    return this.http.put<Seat>(`${this.apiUrl}/seats/${seatId}`, { type, status });
  }
}
