import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss'
})
export class AdminLayout {
  authService = inject(AuthService);
  private router = inject(Router);

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('users')) return 'Quản lý Người dùng';
    if (url.includes('movies')) return 'Quản lý Phim';
    if (url.includes('facilities')) return 'Sơ đồ Rạp';
    if (url.includes('showtimes')) return 'Suất Chiếu';
    if (url.includes('dashboard')) return 'Tổng quan';
    return 'Trang Quản Trị';
  }
}
