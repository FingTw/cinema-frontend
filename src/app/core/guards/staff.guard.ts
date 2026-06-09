import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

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

  const rolesString = authService.currentUserRole();

  if (!rolesString) {
    alert('Bạn cần đăng nhập để truy cập trang nhân viên.');
    router.navigate(['/login']);
    return false;
  }

  const roles = rolesString.split(',').map(r => r.trim().toUpperCase());
  const hasStaffAccess = roles.some(
    role => role === 'ROLE_STAFF' || role === 'ROLE_ADMIN'
  );

  if (!hasStaffAccess) {
    alert('Bạn không có quyền truy cập trang nhân viên.');
    router.navigate(['/']);
    return false;
  }

  return true;
};
