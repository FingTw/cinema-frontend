import { HttpInterceptorFn, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { map, catchError, throwError } from 'rxjs';

export const cryptoInterceptor: HttpInterceptorFn = (req, next) => {
  const secretKey = environment.cryptoKey;

  let encryptedReq = req;

  // Chỉ mã hoá request body với phương thức POST, PUT, PATCH
  if (req.url.startsWith(environment.apiUrl) && ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && !req.url.includes('/vnpay')) {
    try {
      const jsonStr = JSON.stringify(req.body);
      
      // AES encryption
      const encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(jsonStr), CryptoJS.enc.Utf8.parse(secretKey), {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      }).toString();

      encryptedReq = req.clone({
        body: { payload: encrypted }
      });
    } catch (e) {
      console.error('Lỗi mã hoá payload', e);
    }
  }

  return next(encryptedReq).pipe(
    map((event) => {
      if (event instanceof HttpResponse && event.body && typeof event.body === 'object' && 'payload' in event.body) {
        try {
          const encryptedPayload = (event.body as any).payload;
          const decryptedBytes = CryptoJS.AES.decrypt(encryptedPayload, CryptoJS.enc.Utf8.parse(secretKey), {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
          });
          const decryptedStr = decryptedBytes.toString(CryptoJS.enc.Utf8);
          const decryptedBody = JSON.parse(decryptedStr);
          return event.clone({ body: decryptedBody });
        } catch (e) {
          console.error('Lỗi giải mã payload', e);
        }
      }
      return event;
    }),
    catchError((error: HttpErrorResponse) => {
      if (error.error && typeof error.error === 'object' && 'payload' in error.error) {
        try {
          const encryptedPayload = error.error.payload;
          const decryptedBytes = CryptoJS.AES.decrypt(encryptedPayload, CryptoJS.enc.Utf8.parse(secretKey), {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
          });
          const decryptedStr = decryptedBytes.toString(CryptoJS.enc.Utf8);
          const decryptedBody = JSON.parse(decryptedStr);
          
          // Create new error with decrypted body
          const decryptedError = new HttpErrorResponse({
            error: decryptedBody,
            headers: error.headers,
            status: error.status,
            statusText: error.statusText,
            url: error.url || undefined
          });
          return throwError(() => decryptedError);
        } catch (e) {
          console.error('Lỗi giải mã error payload', e);
        }
      }
      return throwError(() => error);
    })
  );
};
