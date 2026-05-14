import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly secretKey = environment.cryptoKey || 'default-secret-key-123';

  constructor() { }

  public setItem(key: string, value: string): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const encryptedValue = CryptoJS.AES.encrypt(value, this.secretKey).toString();
      localStorage.setItem(key, encryptedValue);
    }
  }

  public getItem(key: string): string | null {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const encryptedValue = localStorage.getItem(key);
      if (encryptedValue) {
        try {
          const decryptedBytes = CryptoJS.AES.decrypt(encryptedValue, this.secretKey);
          return decryptedBytes.toString(CryptoJS.enc.Utf8);
        } catch (e) {
          console.error('Lỗi giải mã local storage', e);
          return null;
        }
      }
    }
    return null;
  }

  public removeItem(key: string): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  }
}
