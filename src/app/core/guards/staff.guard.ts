import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NzMessageService } from 'ng-zorro-antd/message';

/**
 * Guard bảo vệ các route /staff.
 * Chỉ cho phép user có role STAFF hoặc ADMIN truy cập.
 */
export const staffGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  const messageService = inject(NzMessageService);

  const rolesString = authService.currentUserRole();

  if (!rolesString) {
    messageService.warning('Bạn cần đăng nhập để truy cập trang nhân viên.');
    router.navigate(['/login']);
    return false;
  }

  const hasStaffAccess = authService.hasPermission('SHOWTIME_CREATE') || authService.hasPermission('USER_READ') || authService.hasPermission('USER_MANAGE');

  if (!hasStaffAccess) {
    // User role -> Không có quyền truy cập
    messageService.error('Bạn không có quyền truy cập giao diện nhân viên.');
    router.navigate(['/']);
    return false;
  }

  return true;
};
