import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { BookingService, BookingDetail } from '@core/services/booking.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-ticket-checkin',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MatCardModule, 
    MatButtonModule, 
    MatInputModule, 
    MatIconModule, 
    MatChipsModule, 
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  template: `
    <div class="max-w-xl mx-auto space-y-4" style="padding: 24px;">
      
      <!-- Search Card -->
      <mat-card>
        <mat-card-header>
          <mat-card-title style="font-size: 14px; font-weight: 500; text-transform: uppercase; color: #666; margin-bottom: 16px;">
            Kiểm tra & Check-in vé
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div style="display: flex; gap: 16px; align-items: baseline;">
            <mat-form-field appearance="outline" style="flex: 1;">
              <mat-label>Nhập mã đơn hàng</mat-label>
              <input matInput [(ngModel)]="bookingId" (keyup.enter)="searchBooking()" placeholder="Ví dụ: BKG-1234">
              <mat-icon matPrefix>search</mat-icon>
            </mat-form-field>
            <button mat-flat-button color="primary" style="height: 56px; margin-top: 4px;" (click)="searchBooking()" [disabled]="loading()">
              Tìm kiếm
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading Spinner -->
      @if (loading()) {
        <div style="display: flex; justify-content: center; padding: 32px;">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      }

      <!-- Booking Detail Card -->
      @if (booking()) {
        <mat-card>
          <mat-card-header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <mat-card-title>{{ booking()?.movieTitle }}</mat-card-title>
            <mat-chip-set>
              <mat-chip [color]="getStatusColor(booking()?.status!)" highlighted>
                {{ getStatusLabel(booking()?.status!) }}
              </mat-chip>
            </mat-chip-set>
          </mat-card-header>
          
          <mat-divider></mat-divider>
          
          <mat-card-content style="padding-top: 16px;">
            <div style="display: flex; flex-direction: column; gap: 12px; font-size: 14px;">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #666;">Khách hàng</span>
                <strong>{{ booking()?.username }}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #666;">Suất chiếu</span>
                <strong>{{ booking()?.showtimeStart | date:'HH:mm dd/MM/yyyy' }}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #666;">Phòng</span>
                <strong>{{ booking()?.roomName }}</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #666;">Ghế</span>
                <strong>{{ getSeatsLabel() }}</strong>
              </div>
            </div>
          </mat-card-content>

          <mat-divider></mat-divider>

          <mat-card-actions style="padding: 16px; display: flex; flex-direction: column; gap: 16px;">
            @if (booking()?.status === 'CONFIRMED') {
              <div style="width: 100%; text-align: center; color: #388e3c; background: #e8f5e9; padding: 12px; border-radius: 4px;">
                <strong>Vé hợp lệ — Cho phép khách vào phòng</strong>
              </div>
              <button mat-flat-button color="accent" style="width: 100%; height: 48px;" (click)="confirmCheckin()">
                Xác nhận soát vé
              </button>
            } @else if (booking()?.status === 'PENDING') {
              <div style="width: 100%; text-align: center; color: #f57c00; background: #fff3e0; padding: 12px; border-radius: 4px;">
                <strong>Vé chưa thanh toán</strong>
              </div>
            } @else {
              <div style="width: 100%; text-align: center; color: #d32f2f; background: #ffebee; padding: 12px; border-radius: 4px;">
                <strong>Vé không hợp lệ hoặc đã bị hủy</strong>
              </div>
            }
          </mat-card-actions>
        </mat-card>
      } @else if (searched() && !loading()) {
        <mat-card>
          <mat-card-content style="text-align: center; padding: 32px; color: #666;">
            Không tìm thấy đơn hàng với mã vé này.
          </mat-card-content>
        </mat-card>
      }
    </div>
  `
})
export class TicketCheckinComponent {
  private bookingService = inject(BookingService);
  private message = inject(NzMessageService);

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
    this.message.success('Đã xác nhận soát vé thành công!');
    this.booking.set(null);
    this.bookingId = '';
    this.searched.set(false);
  }

  getStatusLabel(status: string) {
    const map: any = { 'PENDING': 'Chờ TT', 'CONFIRMED': 'Hợp lệ', 'CANCELLED': 'Đã hủy' };
    return map[status] || status;
  }

  getStatusColor(status: string): string {
    if (status === 'CONFIRMED') return 'primary';
    if (status === 'CANCELLED') return 'warn';
    return 'accent';
  }

  getSeatsLabel() {
    return this.booking()?.seats.map(s => `${s.rowLabel}${s.colNumber}`).join(', ');
  }
}
