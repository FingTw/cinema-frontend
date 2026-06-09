import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

export interface SeatStatus {
  seatId: string;
  rowLabel: string;
  colNumber: number;
  type: string;
  status: 'AVAILABLE' | 'HELD' | 'SOLD';
  price: number;
}

export interface CreateBookingRequest {
  showtimeId: string;
  seatIds: string[];
}

export interface BookingResponse {
  id: string;
  userId: string;
  showtimeId: string;
  totalPrice: number;
  status: string;
  expiresAt: string;
  seatIds: string[];
  paymentUrl: string;
}

export interface SeatInfo {
  seatId: string;
  rowLabel: string;
  colNumber: number;
  type: string;
  price: number;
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
  seats: SeatInfo[];
  checkedIn: boolean;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}`;

  getSeatStatuses(showtimeId: string): Observable<SeatStatus[]> {
    return this.http.get<SeatStatus[]>(`${this.apiUrl}/showtimes/${showtimeId}/seats`);
  }

  createBooking(request: CreateBookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.apiUrl}/bookings`, request);
  }

  /** Lấy lịch sử đặt vé của user hiện tại */
  getMyBookings(): Observable<BookingDetail[]> {
    return this.http.get<BookingDetail[]>(`${this.apiUrl}/bookings/my`);
  }

  /** Xem chi tiết 1 booking */
  getBookingDetail(bookingId: string): Observable<BookingDetail> {
    return this.http.get<BookingDetail>(`${this.apiUrl}/bookings/${bookingId}`);
  }

  /** Hủy booking PENDING */
  cancelBooking(bookingId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/bookings/${bookingId}`);
  }

  /** Bán vé trực tiếp tại quầy (Staff) */
  createDirectBooking(request: CreateBookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(`${this.apiUrl}/admin/bookings/direct`, request);
  }

  /** In vé/hóa đơn Jasper (Staff) */
  printTicket(bookingId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/admin/reports/bookings/${bookingId}/receipt/pdf`, { responseType: 'blob' });
  }
}
