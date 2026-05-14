import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService, BookingDetail } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-ticket-checkin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="checkin-container">
      <div class="search-box card">
        <h3>Kiểm Tra & Check-in Vé</h3>
        <div class="input-group">
          <input type="text" [(ngModel)]="bookingId" placeholder="Nhập mã đơn hàng (Booking ID)..." (keyup.enter)="searchBooking()">
          <button (click)="searchBooking()" [disabled]="loading()">TÌM KIẾM</button>
        </div>
      </div>

      @if (loading()) {
        <div class="loader">Đang tìm kiếm...</div>
      }

      @if (booking()) {
        <div class="booking-result card" [class.confirmed]="booking()?.status === 'CONFIRMED'">
          <div class="result-header">
            <span class="status-badge">{{ getStatusLabel(booking()?.status!) }}</span>
            <h4>{{ booking()?.movieTitle }}</h4>
          </div>
          
          <div class="result-body">
            <div class="info-row">
              <span class="label">Khách hàng:</span>
              <span class="value">{{ booking()?.username }}</span>
            </div>
            <div class="info-row">
              <span class="label">Suất chiếu:</span>
              <span class="value">{{ booking()?.showtimeStart | date:'HH:mm dd/MM/yyyy' }}</span>
            </div>
            <div class="info-row">
              <span class="label">Phòng:</span>
              <span class="value">{{ booking()?.roomName }}</span>
            </div>
            <div class="info-row">
              <span class="label">Ghế:</span>
              <span class="value">{{ getSeatsLabel() }}</span>
            </div>
          </div>

          @if (booking()?.status === 'CONFIRMED') {
            <div class="action-box">
              <p class="success-msg">✅ Vé hợp lệ. Vui lòng cho khách vào phòng.</p>
              <button class="btn-checkin" (click)="confirmCheckin()">XÁC NHẬN SOÁT VÉ</button>
            </div>
          } @else if (booking()?.status === 'PENDING') {
            <div class="action-box warning">
              <p class="warning-msg">⚠️ Vé chưa thanh toán. Yêu cầu thanh toán trước khi vào.</p>
            </div>
          } @else {
            <div class="action-box error">
              <p class="error-msg">❌ Vé không hợp lệ hoặc đã bị hủy.</p>
            </div>
          }
        </div>
      } @else if (searched() && !loading()) {
        <div class="no-result card">
          <p>Không tìm thấy đơn hàng với mã này.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkin-container { max-width: 600px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
    .card { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
    h3 { margin-top: 0; color: #2d3436; margin-bottom: 20px; }
    
    .input-group { display: flex; gap: 10px; }
    input { flex: 1; padding: 12px 15px; border: 1px solid #dfe6e9; border-radius: 8px; font-size: 1rem; outline: none; }
    input:focus { border-color: #0984e3; }
    button { padding: 0 25px; background: #0984e3; color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
    
    .booking-result { border-left: 5px solid #dfe6e9; }
    .booking-result.confirmed { border-left-color: #27ae60; }
    
    .result-header { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; }
    .status-badge { background: #f1f2f6; padding: 4px 10px; border-radius: 4px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
    .confirmed .status-badge { background: #e3fcef; color: #27ae60; }
    h4 { margin: 0; font-size: 1.2rem; color: #2d3436; }
    
    .result-body { display: flex; flex-direction: column; gap: 12px; margin-bottom: 25px; }
    .info-row { display: flex; justify-content: space-between; font-size: 0.95rem; }
    .label { color: #636e72; }
    .value { font-weight: 600; }
    
    .action-box { padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center; }
    .success-msg { color: #27ae60; font-weight: 600; margin-bottom: 15px; }
    .warning-msg { color: #f39c12; font-weight: 600; }
    .error-msg { color: #e74c3c; font-weight: 600; }
    
    .btn-checkin { width: 100%; padding: 15px; background: #27ae60; color: white; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
    .loader { text-align: center; color: #0984e3; padding: 20px; }
  `]
})
export class TicketCheckinComponent {
  private bookingService = inject(BookingService);

  bookingId = '';
  booking = signal<BookingDetail | null>(null);
  loading = signal(false);
  searched = signal(false);

  searchBooking() {
    if (!this.bookingId.trim()) return;
    
    this.loading.set(true);
    this.searched.set(true);
    this.bookingService.getBookingDetail(this.bookingId).subscribe({
      next: (res) => {
        this.booking.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.booking.set(null);
        this.loading.set(false);
      }
    });
  }

  confirmCheckin() {
    alert('Đã xác nhận soát vé thành công!');
    this.booking.set(null);
    this.bookingId = '';
    this.searched.set(false);
  }

  getStatusLabel(status: string) {
    const map: any = { 'PENDING': 'Chờ TT', 'CONFIRMED': 'Hợp lệ', 'CANCELLED': 'Đã hủy' };
    return map[status] || status;
  }

  getSeatsLabel() {
    return this.booking()?.seats.map(s => `${s.rowLabel}${s.colNumber}`).join(', ');
  }
}
