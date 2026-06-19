import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzQRCodeModule } from 'ng-zorro-antd/qr-code';
import { BarcodeDirective } from '@shared/directives/barcode.directive';
import { AdminDashboardService, BookingDetail } from '@core/services/admin-dashboard.service';

@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, FormsModule, NzQRCodeModule, BarcodeDirective],
  templateUrl: './booking-management.html',
  styleUrl: './booking-management.scss',
})
export class BookingManagementComponent implements OnInit {
  private adminService = inject(AdminDashboardService);

  bookings = signal<BookingDetail[]>([]);
  filteredBookings = signal<BookingDetail[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeFilter = signal('ALL');

  // New signals for search, modal, alerts, and loaders
  searchQuery = signal('');
  selectedBooking = signal<BookingDetail | null>(null);
  checkingIn = signal(false);
  printingTicketId = signal<string | null>(null);
  alertMessage = signal<string | null>(null);
  alertType = signal<'success' | 'error'>('success');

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
    let list = this.bookings();
    if (status !== 'ALL') {
      list = list.filter(b => b.status === status);
    }
    
    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      list = list.filter(b => 
        b.id.toLowerCase().includes(query) || 
        b.username?.toLowerCase().includes(query) ||
        b.movieTitle?.toLowerCase().includes(query)
      );
    }
    
    this.filteredBookings.set(list);
  }

  searchBooking(): void {
    this.applyFilter(this.activeFilter());
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.applyFilter(this.activeFilter());
  }

  openTicketDetails(booking: BookingDetail): void {
    this.selectedBooking.set(booking);
  }

  closeTicketDetails(): void {
    this.selectedBooking.set(null);
  }

  confirmCheckin(booking: BookingDetail): void {
    if (booking.status !== 'CONFIRMED') {
      this.showAlert('Chỉ vé đã thanh toán (CONFIRMED) mới được phép check-in!', 'error');
      return;
    }
    if (booking.checkedIn) {
      this.showAlert('Vé này đã được check-in trước đó rồi!', 'error');
      return;
    }

    this.checkingIn.set(true);
    this.adminService.checkinBooking(booking.id).subscribe({
      next: () => {
        this.checkingIn.set(false);
        this.showAlert('Check-in thành công!', 'success');
        
        // Update local state
        const updatedList = this.bookings().map(b => {
          if (b.id === booking.id) {
            return { ...b, checkedIn: true };
          }
          return b;
        });
        this.bookings.set(updatedList);
        this.applyFilter(this.activeFilter());
        
        // Update current selected booking modal
        if (this.selectedBooking() && this.selectedBooking()!.id === booking.id) {
          this.selectedBooking.set({ ...this.selectedBooking()!, checkedIn: true });
        }
      },
      error: (err) => {
        this.checkingIn.set(false);
        this.showAlert('Lỗi khi check-in: ' + (err.error?.message || 'Không thể kết nối đến máy chủ'), 'error');
      }
    });
  }

  printTicketPdf(booking: BookingDetail): void {
    this.printingTicketId.set(booking.id);
    this.adminService.getTicketPdf(booking.id).subscribe({
      next: (blob) => {
        const fileURL = URL.createObjectURL(blob);
        const win = window.open(fileURL, '_blank');
        if (win) {
          win.focus();
        } else {
          const a = document.createElement('a');
          a.href = fileURL;
          a.download = `ticket_${booking.id}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        this.printingTicketId.set(null);
      },
      error: (err) => {
        this.printingTicketId.set(null);
        alert('Lỗi khi xuất file in vé PDF!');
        console.error('Error exporting ticket PDF:', err);
      }
    });
  }

  private showAlert(message: string, type: 'success' | 'error'): void {
    this.alertMessage.set(message);
    this.alertType.set(type);
    setTimeout(() => {
      this.alertMessage.set(null);
    }, 4000);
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
