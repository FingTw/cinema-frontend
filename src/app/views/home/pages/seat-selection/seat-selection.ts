import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingService, SeatStatus } from '@core/services/booking.service';
import { Header } from '@layouts/header/header';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-seat-selection',
  standalone: true,
  imports: [CommonModule, Header],
  templateUrl: './seat-selection.html',
  styleUrl: './seat-selection.scss'
})
export class SeatSelectionComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private bookingService = inject(BookingService);
  private message = inject(NzMessageService);

  showtimeId: string = '';
  seats: SeatStatus[] = [];
  selectedSeatIds: Set<string> = new Set();
  isLoading = true;

  rows: string[] = [];
  seatsByRow: Map<string, SeatStatus[]> = new Map();

  ngOnInit(): void {
    this.showtimeId = this.route.snapshot.paramMap.get('showtimeId') || '';
    if (this.showtimeId) {
      this.loadSeats();
    }
  }

  loadSeats() {
    this.bookingService.getSeatStatuses(this.showtimeId).subscribe({
      next: (data) => {
        this.seats = data;
        this.processSeats();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Loi tai so do ghe:', err);
        this.isLoading = false;
      }
    });
  }

  processSeats() {
    // Nhóm ghế theo hàng để hiển thị Grid
    const rowSet = new Set<string>();
    this.seats.forEach(s => rowSet.add(s.rowLabel));
    this.rows = Array.from(rowSet).sort();

    this.rows.forEach(row => {
      const rowSeats = this.seats
        .filter(s => s.rowLabel === row)
        .sort((a, b) => a.colNumber - b.colNumber);
      this.seatsByRow.set(row, rowSeats);
    });
  }

  toggleSeat(seat: SeatStatus) {
    if (seat.status !== 'AVAILABLE') return;

    if (this.selectedSeatIds.has(seat.seatId)) {
      this.selectedSeatIds.delete(seat.seatId);
    } else {
      if (this.selectedSeatIds.size >= 8) {
        this.message.warning('Bạn chỉ có thể chọn tối đa 8 ghế!');
        return;
      }
      this.selectedSeatIds.add(seat.seatId);
    }
  }

  isSelected(seatId: string): boolean {
    return this.selectedSeatIds.has(seatId);
  }

  getTotalPrice(): number {
    let total = 0;
    this.seats.forEach(s => {
      if (this.selectedSeatIds.has(s.seatId)) {
        total += s.price;
      }
    });
    return total;
  }

  getSelectedSeatsLabel(): string {
    const selected = this.seats.filter(s => this.selectedSeatIds.has(s.seatId));
    return selected.map(s => `${s.rowLabel}${s.colNumber}`).join(', ');
  }

  confirmBooking() {
    if (this.selectedSeatIds.size === 0) {
      this.message.warning('Vui lòng chọn ít nhất 1 ghế!');
      return;
    }

    const request = {
      showtimeId: this.showtimeId,
      seatIds: Array.from(this.selectedSeatIds)
    };

    this.isLoading = true;
    this.bookingService.createBooking(request).subscribe({
      next: (res) => {
        // Redirect sang trang thanh toán VNPay
        window.location.href = res.paymentUrl;
      },
      error: (err) => {
        this.message.error(err.error?.message || 'Có lỗi xảy ra khi giữ chỗ. Vui lòng thử lại!');
        this.loadSeats(); // Refresh lại sơ đồ ghế
      }
    });
  }
}
