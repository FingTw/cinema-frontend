import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService, UserProfile } from '@core/services/profile.service';
import { BookingService } from '@core/services/booking.service';
import { AuthService } from '@core/services/auth.service';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { finalize } from 'rxjs';

import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzQRCodeModule } from 'ng-zorro-antd/qr-code';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { BarcodeDirective } from '@shared/directives/barcode.directive';
import { Header } from '@layouts/header/header';
import { Footer } from '@layouts/footer/footer';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTabsModule,
    NzCardModule,
    NzInputModule,
    NzButtonModule,
    NzTagModule,
    NzEmptyModule,
    NzModalModule,
    NzIconModule,
    NzAvatarModule,
    NzDividerModule,
    NzQRCodeModule,
    NzSwitchModule,
    BarcodeDirective,
    Header,
    Footer
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfileComponent implements OnInit {
  private profileService = inject(ProfileService);
  private bookingService = inject(BookingService);
  private message = inject(NzMessageService);
  authService = inject(AuthService);

  profile: UserProfile | null = null;
  bookings: any[] = [];
  
  loadingProfile = true;
  loadingBookings = true;
  updatingProfile = false;
  isEditMode = false;

  isTicketModalVisible = false;
  selectedTicket: any = null;

  editEmail = '';

  ngOnInit() {
    this.loadProfile();
    this.loadBookings();
  }

  loadProfile() {
    this.loadingProfile = true;
    this.profileService.getProfile()
      .pipe(finalize(() => this.loadingProfile = false))
      .subscribe({
        next: (res) => {
          this.profile = res;
        },
        error: (err) => {
          this.message.error('Không thể tải thông tin cá nhân');
          console.error(err);
        }
      });
  }

  toggleEditMode() {
    if (this.isEditMode) {
      // Cancel edit mode: reset email to original
      if (this.profile) {
        this.editEmail = this.profile.email;
      }
    } else {
      // Enter edit mode: set current email to edit buffer
      if (this.profile) {
        this.editEmail = this.profile.email;
      }
    }
    this.isEditMode = !this.isEditMode;
  }

  loadBookings() {
    this.loadingBookings = true;
    this.bookingService.getMyBookings()
      .pipe(finalize(() => this.loadingBookings = false))
      .subscribe({
        next: (res) => {
          this.bookings = res;
        },
        error: (err) => {
          this.message.error('Không thể tải lịch sử đặt vé');
          console.error(err);
        }
      });
  }

  updateProfile() {
    if (!this.editEmail) {
      this.message.warning('Email không được để trống');
      return;
    }
    
    this.updatingProfile = true;
    this.profileService.updateProfile(this.editEmail)
      .pipe(finalize(() => this.updatingProfile = false))
      .subscribe({
        next: (res) => {
          this.profile = res;
          this.isEditMode = false;
          this.message.success('Cập nhật thông tin thành công');
        },
        error: (err) => {
          this.message.error('Cập nhật thông tin thất bại');
          console.error(err);
        }
      });
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'PENDING': return 'orange';
      case 'CONFIRMED': return 'green';
      case 'CANCELLED': return 'red';
      default: return 'default';
    }
  }

  getSeatNames(seats: any[]): string {
    if (!seats || seats.length === 0) return 'Chưa chọn ghế';
    return seats.map(s => `${s.rowLabel}${s.colNumber}`).join(', ');
  }

  viewTicket(booking: any) {
    this.selectedTicket = booking;
    this.isTicketModalVisible = true;
  }

  closeTicketModal() {
    this.isTicketModalVisible = false;
    this.selectedTicket = null;
  }
}
