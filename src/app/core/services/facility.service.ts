import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';
import { Room, Seat, Cinema, CinemaComplex } from '@core/models/facility.model';

@Injectable({
  providedIn: 'root'
})
export class FacilityService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin/facilities`;
  private publicUrl = `${environment.apiUrl}/facilities`;

  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/rooms`);
  }

  createRoom(name: string, gridRows: number, gridCols: number, seats: Seat[], cinemaId: string): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms`, { name, gridRows, gridCols, seats, cinemaId });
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

  // --- ADMIN CRUD FOR COMPLEX & CINEMA ---

  getAdminComplexes(): Observable<CinemaComplex[]> {
    return this.http.get<CinemaComplex[]>(`${this.apiUrl}/complexes`);
  }

  createComplex(complex: CinemaComplex): Observable<CinemaComplex> {
    return this.http.post<CinemaComplex>(`${this.apiUrl}/complexes`, complex);
  }

  updateComplex(id: string, complex: CinemaComplex): Observable<CinemaComplex> {
    return this.http.put<CinemaComplex>(`${this.apiUrl}/complexes/${id}`, complex);
  }

  deleteComplex(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/complexes/${id}`);
  }

  getAdminCinemas(): Observable<Cinema[]> {
    return this.http.get<Cinema[]>(`${this.apiUrl}/cinemas`);
  }

  createCinema(cinema: Cinema): Observable<Cinema> {
    return this.http.post<Cinema>(`${this.apiUrl}/cinemas`, cinema);
  }

  updateCinema(id: string, cinema: Cinema): Observable<Cinema> {
    return this.http.put<Cinema>(`${this.apiUrl}/cinemas/${id}`, cinema);
  }

  deleteCinema(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/cinemas/${id}`);
  }

  // --- PUBLIC CLIENT FOR COMPLEX & CINEMA ---

  getPublicComplexes(): Observable<CinemaComplex[]> {
    return this.http.get<CinemaComplex[]>(`${this.publicUrl}/complexes`);
  }

  getPublicCinemas(): Observable<Cinema[]> {
    return this.http.get<Cinema[]>(`${this.publicUrl}/cinemas`);
  }

  getCinemasByComplex(complexId: string): Observable<Cinema[]> {
    return this.http.get<Cinema[]>(`${this.publicUrl}/complexes/${complexId}/cinemas`);
  }
}
