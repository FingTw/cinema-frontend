// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '@environments/environment';
import { AuthService } from '@core/services/auth.service';
import { StorageService } from '@core/services/storage.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Inject các service cần thiết
  const authService = inject(AuthService);
  const router = inject(Router);
  const storageService = inject(StorageService);

  // Lấy token từ StorageService
  const token = storageService.getItem('access_token');

  // Clone request để thêm Header
  let authReq = req;

  // Nếu gọi API nội bộ của chúng ta, gắn Token hoặc API Key
  if (req.url.startsWith(environment.apiUrl)) {
    let headers = req.headers;
    // 1. Gắn Token nếu có
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    } else {
      // 2. Nếu chưa đăng nhập (bao gồm cả lúc login/register), luôn gửi API Key để Backend nhận diện
      headers = headers.set('X-API-Key', environment.apiKey);
    }

    // Optional: Gắn thêm Header cho OpenTelemetry Tracing nếu cần thiết lập thủ công
    headers = headers.set('x-correlation-id', crypto.randomUUID());

    authReq = req.clone({ headers });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // CHỈ xử lý nếu KHÔNG phải đang ở trang login/register/password-policy
      const isAuthPath = req.url.includes('/auth/login') || req.url.includes('/auth/register') || req.url.includes('/auth/password-policy');
      
      if (!isAuthPath) {
        if (error.status === 401) {
          // 401 = Token hết hạn hoặc bị blacklist → Đăng xuất
          authService.logout();
          if (typeof window !== 'undefined') {
            alert('Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!');
          }
          router.navigate(['/login']);
        } else if (error.status === 403) {
          // 403 = Không có quyền → KHÔNG đăng xuất, giữ nguyên token
          if (typeof window !== 'undefined') {
            alert('Bạn không có quyền thực hiện thao tác này.');
          }
          router.navigate(['/']);
        }
      }
      return throwError(() => error);
    })
  );
};
