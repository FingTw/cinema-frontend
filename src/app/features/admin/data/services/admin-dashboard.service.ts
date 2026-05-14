import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface TopMovie {
  movieId: string;
  movieTitle: string;
  bookingCount: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalMovies: number;
  totalShowtimes: number;
  totalRooms: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalRevenue: number;
  moviesShowing: number;
  moviesComingSoon: number;
  showtimesScheduled: number;
  showtimesPlaying: number;
  showtimesCompleted: number;
  topMovies: TopMovie[];
}

export interface BookingDetail {
  id: string;
  userId: string;
  username: string;
  movieTitle: string;
  roomName: string;
  showtimeStart: string;
  showtimeEnd: string;
  totalPrice: number;
  status: string;
  expiresAt: string;
  paymentTransactionId: string;
  createdAt: string;
  seats: { seatId: string; rowLabel: string; colNumber: number; type: string; price: number }[];
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/admin`;

  /** Lấy dữ liệu thống kê Dashboard */
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`);
  }

  /** Lấy tất cả booking (Admin) */
  getAllBookings(): Observable<BookingDetail[]> {
    return this.http.get<BookingDetail[]>(`${this.apiUrl}/bookings`);
  }
}
