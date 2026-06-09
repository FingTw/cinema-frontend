import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-staff-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './staff-layout.html',
  styleUrl: './staff-layout.scss'
})
export class StaffLayout {
  authService = inject(AuthService);
  private router = inject(Router);

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('pos')) return 'Bán vé trực tiếp';
    if (url.includes('checkin')) return 'Soát vé (Check-in)';
    if (url.includes('bookings')) return 'Kiểm tra đơn vé';
    if (url.includes('showtimes')) return 'Lịch chiếu';
    if (url.includes('dashboard')) return 'Tổng quan công việc';
    return 'Trang Nhân Viên';
  }
}
