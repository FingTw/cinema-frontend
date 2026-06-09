import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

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

  const rolesString = authService.currentUserRole();

  if (!rolesString) {
    // Chưa đăng nhập
    alert('Bạn cần đăng nhập để truy cập trang quản trị.');
    router.navigate(['/login']);
    return false;
  }

  // Kiểm tra role — roles lưu dạng "ROLE_ADMIN" hoặc "ROLE_ADMIN,ROLE_STAFF"
  const roles = rolesString.split(',').map(r => r.trim().toUpperCase());
  const hasAdminAccess = roles.some(
    role => role === 'ROLE_ADMIN' || role === 'ROLE_STAFF'
  );

  if (!hasAdminAccess) {
    // User role → không cho vào, giữ nguyên token, quay về home
    alert('Bạn không có quyền truy cập trang quản trị. Chỉ Admin và Staff mới được phép.');
    router.navigate(['/']);
    return false;
  }

  return true;
};
