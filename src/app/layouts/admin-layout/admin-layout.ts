import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NgIf } from '@angular/common';

import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, NgIf,
    NzLayoutModule, NzMenuModule, NzDropDownModule, NzAvatarModule, NzBreadCrumbModule
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss'
})
export class AdminLayout {
  authService = inject(AuthService);
  private router = inject(Router);
  
  isCollapsed = false;

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('users')) return 'Quản lý Người dùng';
    if (url.includes('roles')) return 'Quản lý Phân quyền';
    if (url.includes('movies')) return 'Quản lý Phim';
    if (url.includes('genres')) return 'Thể loại Phim';
    if (url.includes('cinemas')) return 'Cụm Rạp & Rạp';
    if (url.includes('home-management')) return 'Quản lý Trang chủ';
    if (url.includes('facilities')) return 'Sơ đồ Rạp';
    if (url.includes('showtimes')) return 'Suất Chiếu';
    if (url.includes('bookings')) return 'Quản lý Đơn vé';
    if (url.includes('dashboard')) return 'Tổng quan';
    if (url.includes('settings')) return 'Cấu hình hệ thống';
    if (url.includes('logs')) return 'Trace Logs hệ thống';
    if (url.includes('sessions')) return 'Phiên Đăng Nhập';
    return 'Trang Quản Trị';
  }
}
