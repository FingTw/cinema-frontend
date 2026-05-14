import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService, BookingDetail } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, CurrencyPipe],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css',
})
export class MyBookingsComponent implements OnInit {
  private bookingService = inject(BookingService);

  bookings = signal<BookingDetail[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading.set(true);
    this.bookingService.getMyBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Không thể tải lịch sử đặt vé.');
        this.loading.set(false);
      }
    });
  }

  cancelBooking(bookingId: string): void {
    if (!confirm('Bạn có chắc muốn hủy đơn đặt vé này?')) return;
    this.bookingService.cancelBooking(bookingId).subscribe({
      next: () => {
        this.loadBookings(); // Reload after cancel
      },
      error: (err) => {
        alert(err.error?.message || 'Không thể hủy đơn đặt vé.');
      }
    });
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      'PENDING': 'Chờ thanh toán',
      'CONFIRMED': 'Đã thanh toán',
      'CANCELLED': 'Đã hủy',
      'EXPIRED': 'Hết hạn'
    };
    return map[status] || status;
  }

  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }
}
