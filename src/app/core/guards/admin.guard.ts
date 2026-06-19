import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NzMessageService } from 'ng-zorro-antd/message';

/**
 * Guard bảo vệ các route /admin.
 * Chỉ cho phép user có role ADMIN hoặc STAFF truy cập.
 * Nếu không có quyền → hiển thị thông báo, giữ nguyên token, quay về trang chủ.
 */
export const adminGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);

  // SSR: Bỏ qua guard trên server — để client-side xử lý
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const authService = inject(AuthService);
  const router = inject(Router);
  const messageService = inject(NzMessageService);

  const rolesString = authService.currentUserRole();

  if (!rolesString) {
    // Chưa đăng nhập
    messageService.warning('Bạn cần đăng nhập để truy cập trang quản trị.');
    router.navigate(['/login']);
    return false;
  }

  const hasAdminAccess = authService.hasPermission('USER_READ') || authService.hasPermission('USER_MANAGE');

  if (!hasAdminAccess) {
    // Không có quyền -> chặn
    messageService.error('Bạn không có quyền truy cập trang quản trị. Yêu cầu quyền USER_READ hoặc USER_MANAGE.');
    router.navigate(['/']);
    return false;
  }

  return true;
};
