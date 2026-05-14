import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { AdminDashboardService, BookingDetail } from '../../data/services/admin-dashboard.service';

@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe],
  templateUrl: './booking-management.html',
  styleUrl: './booking-management.css',
})
export class BookingManagementComponent implements OnInit {
  private adminService = inject(AdminDashboardService);

  bookings = signal<BookingDetail[]>([]);
  filteredBookings = signal<BookingDetail[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeFilter = signal('ALL');

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading.set(true);
    this.adminService.getAllBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.applyFilter(this.activeFilter());
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Không thể tải danh sách đơn đặt vé.');
        this.loading.set(false);
      }
    });
  }

  filterBy(status: string): void {
    this.activeFilter.set(status);
    this.applyFilter(status);
  }

  private applyFilter(status: string): void {
    if (status === 'ALL') {
      this.filteredBookings.set(this.bookings());
    } else {
      this.filteredBookings.set(
        this.bookings().filter(b => b.status === status)
      );
    }
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      'PENDING': 'Chờ TT',
      'CONFIRMED': 'Đã TT',
      'CANCELLED': 'Đã hủy',
      'EXPIRED': 'Hết hạn'
    };
    return map[status] || status;
  }

  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }
}
