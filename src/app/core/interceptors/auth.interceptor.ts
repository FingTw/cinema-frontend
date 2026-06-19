// src/app/core/interceptors/auth.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '@environments/environment';
import { AuthService } from '@core/services/auth.service';
import { NzModalService } from 'ng-zorro-antd/modal';

let isShowingExpiredModal = false;

/**
 * Auth Interceptor — phiên bản HttpOnly Cookie.
 *
 * Thay đổi so với phiên bản cũ:
 *  1. KHÔNG gắn Authorization Header nữa (Cookie tự đính kèm bởi trình duyệt)
 *  2. THÊM withCredentials: true cho mọi request tới API (bắt buộc cho Cookie cross-origin)
 *  3. THÊM CSRF token (X-XSRF-TOKEN) cho mọi request mutating (POST/PUT/DELETE)
 *  4. Vẫn giữ X-API-Key cho các request public khi chưa đăng nhập
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const modalService = inject(NzModalService);

  let authReq = req;

  // Chỉ xử lý nếu gọi API nội bộ
  if (req.url.startsWith(environment.apiUrl)) {
    let headers = req.headers;

    // 1. Luôn luôn gắn X-API-Key cho mọi request để Gateway (ClientSecurityGuardFilter) cho phép đi qua
    headers = headers.set('X-API-Key', environment.apiKey);

    // 2. Gắn CSRF token cho request mutating (POST, PUT, DELETE)
    const method = req.method.toUpperCase();
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
      const csrfToken = getCookie('XSRF-TOKEN');
      if (csrfToken) {
        headers = headers.set('X-XSRF-TOKEN', csrfToken);
      }
    }

    // 3. Gắn correlation ID cho tracing
    headers = headers.set('x-correlation-id', crypto.randomUUID());

    // 4. Clone request với withCredentials: true (bắt buộc cho Cookie cross-origin)
    // Chỉ thêm withCredentials nếu đang ở trình duyệt (để tránh lỗi CORS khi SSR gọi API local)
    const isBrowser = typeof window !== 'undefined';
    
    authReq = req.clone({
      headers,
      withCredentials: isBrowser
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthPath = req.url.includes('/auth/login') || req.url.includes('/auth/register') || req.url.includes('/auth/password-policy') || req.url.includes('/auth/logout');

      if (!isAuthPath) {
        if (error.status === 401) {
          // 401 = Cookie hết hạn hoặc bị blacklist → Đăng xuất
          authService.logout();

          if (!isShowingExpiredModal) {
            isShowingExpiredModal = true;
            if (typeof window !== 'undefined') {
              modalService.error({
                nzTitle: 'Lỗi xác thực',
                nzContent: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!',
                nzOnOk: () => { isShowingExpiredModal = false; }
              });
            }
            router.navigate(['/login']);
          }
        } else if (error.status === 403) {
          // 403 = Không có quyền
          if (typeof window !== 'undefined') {
            modalService.error({
              nzTitle: 'Từ chối truy cập',
              nzContent: 'Bạn không có quyền thực hiện thao tác này.'
            });
          }
          router.navigate(['/']);
        }
      }
      return throwError(() => error);
    })
  );
};

/**
 * Helper: Đọc Cookie bằng JavaScript.
 * Chỉ đọc được Cookie KHÔNG có flag HttpOnly (như XSRF-TOKEN).
 * Cookie ACCESS_TOKEN (HttpOnly) sẽ KHÔNG bao giờ thấy ở đây — đó là mục đích bảo mật.
 */
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
}
