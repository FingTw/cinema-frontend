import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vì signal currentUser() được populate từ JWT
  if (authService.currentUser()) {
    return true;
  }

  // Chuyển hướng về login nếu chưa đăng nhập
  router.navigate(['/login']);
  return false;
};
