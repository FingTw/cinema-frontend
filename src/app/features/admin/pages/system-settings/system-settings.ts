import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSpecialChar: boolean;
}

export interface CorsConfig {
  id?: string;
  allowedOrigins: string;
  allowedMethods: string;
  allowedHeaders: string;
}

export interface SystemSecurityConfig {
  id?: string;
  clientKey: string;
  gatewayProtectedPaths: string;
  serviceBypassPaths: string;
}

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-container">
      <h2>Cấu hình hệ thống</h2>
      
      <div class="setting-card">
        <h3>Chính sách mật khẩu</h3>
        <form (ngSubmit)="savePasswordPolicy()" *ngIf="passwordPolicy">
          <div class="form-group">
            <label>Độ dài tối thiểu</label>
            <input type="number" [(ngModel)]="passwordPolicy.minLength" name="minLength" min="4" class="form-control">
          </div>
          <div class="form-group-checkbox">
            <input type="checkbox" [(ngModel)]="passwordPolicy.requireUppercase" name="requireUppercase" id="requireUppercase">
            <label for="requireUppercase">Yêu cầu chữ hoa</label>
          </div>
          <div class="form-group-checkbox">
            <input type="checkbox" [(ngModel)]="passwordPolicy.requireLowercase" name="requireLowercase" id="requireLowercase">
            <label for="requireLowercase">Yêu cầu chữ thường</label>
          </div>
          <div class="form-group-checkbox">
            <input type="checkbox" [(ngModel)]="passwordPolicy.requireNumber" name="requireNumber" id="requireNumber">
            <label for="requireNumber">Yêu cầu số</label>
          </div>
          <div class="form-group-checkbox">
            <input type="checkbox" [(ngModel)]="passwordPolicy.requireSpecialChar" name="requireSpecialChar" id="requireSpecialChar">
            <label for="requireSpecialChar">Yêu cầu ký tự đặc biệt</label>
          </div>
          <button type="submit" class="btn btn-primary">Lưu Chính Sách Mật Khẩu</button>
        </form>
      </div>

      <div class="setting-card mt-4">
        <h3>Cấu hình CORS (Public APIs)</h3>
        <p class="text-muted">Cấu hình bảo mật Cross-Origin cho các APIs được gọi từ Web Browser.</p>
        <form (ngSubmit)="saveCorsConfig()" *ngIf="corsConfig">
          <div class="form-group">
            <label>Allowed Origins (cách nhau bởi dấu phẩy)</label>
            <input type="text" [(ngModel)]="corsConfig.allowedOrigins" name="allowedOrigins" class="form-control" placeholder="http://localhost:4200, https://my-cinema.com">
          </div>
          <div class="form-group">
            <label>Allowed Methods</label>
            <input type="text" [(ngModel)]="corsConfig.allowedMethods" name="allowedMethods" class="form-control" placeholder="GET,POST,PUT,DELETE,OPTIONS">
          </div>
          <div class="form-group">
            <label>Allowed Headers</label>
            <input type="text" [(ngModel)]="corsConfig.allowedHeaders" name="allowedHeaders" class="form-control" placeholder="*">
          </div>
          <button type="submit" class="btn btn-primary">Lưu Cấu Hình CORS</button>
        </form>
      </div>

      <div class="setting-card mt-4">
        <h3>Cấu hình Khóa & API Key bảo vệ (Security Settings)</h3>
        <p class="text-muted">Cấu hình API Key và danh sách đường dẫn cần bảo vệ tại Gateway hoặc bỏ qua tại Microservices.</p>
        <form (ngSubmit)="saveSecurityConfig()" *ngIf="securityConfig">
          <div class="form-group">
            <label>API Key / Client Key (Khóa xác thực client)</label>
            <input type="text" [(ngModel)]="securityConfig.clientKey" name="clientKey" class="form-control" placeholder="my-secret-dev-api-key">
          </div>
          <div class="form-group">
            <label>Gateway Protected Paths (Đường dẫn yêu cầu API Key ở Gateway - cách nhau bởi dấu phẩy)</label>
            <textarea [(ngModel)]="securityConfig.gatewayProtectedPaths" name="gatewayProtectedPaths" class="form-control" rows="3" placeholder="/api/v1/auth/login,/api/v1/auth/register"></textarea>
          </div>
          <div class="form-group">
            <label>Service Bypass Paths (Đường dẫn bỏ qua API Key ở Microservices - cách nhau bởi dấu phẩy)</label>
            <textarea [(ngModel)]="securityConfig.serviceBypassPaths" name="serviceBypassPaths" class="form-control" rows="3" placeholder="/actuator,/api/v1/movies"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Lưu Cấu Hình Khóa Bảo Mật</button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .settings-container { padding: 20px; }
    .setting-card { 
      background: white; 
      padding: 20px; 
      border-radius: 8px; 
      box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
      margin-bottom: 20px;
    }
    .form-group { margin-bottom: 15px; }
    .form-group label { display: block; margin-bottom: 5px; font-weight: bold; }
    .form-control { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
    .form-group-checkbox { margin-bottom: 10px; display: flex; align-items: center; }
    .form-group-checkbox input { margin-right: 8px; }
    .btn { padding: 10px 15px; border: none; border-radius: 4px; cursor: pointer; }
    .btn-primary { background-color: #007bff; color: white; }
    .btn-primary:hover { background-color: #0056b3; }
    .mt-4 { margin-top: 1.5rem; }
    .text-muted { color: #6c757d; font-size: 0.9rem; margin-bottom: 15px; }
  `]
})
export class SystemSettingsComponent implements OnInit {
  passwordPolicy: PasswordPolicy = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialChar: true
  };

  corsConfig: CorsConfig = {
    allowedOrigins: '*',
    allowedMethods: 'GET,POST,PUT,DELETE,OPTIONS',
    allowedHeaders: '*'
  };

  securityConfig: SystemSecurityConfig = {
    clientKey: '',
    gatewayProtectedPaths: '',
    serviceBypassPaths: ''
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadPasswordPolicy();
    this.loadCorsConfig();
    this.loadSecurityConfig();
  }

  loadPasswordPolicy() {
    this.http.get<PasswordPolicy>(`${environment.apiUrl}/admin/password-policy`)
      .subscribe({
        next: (res) => this.passwordPolicy = res,
        error: (err) => console.error('Error loading password policy', err)
      });
  }

  savePasswordPolicy() {
    this.http.put(`${environment.apiUrl}/admin/password-policy`, this.passwordPolicy)
      .subscribe({
        next: () => alert('Lưu chính sách mật khẩu thành công!'),
        error: (err) => alert('Lỗi khi lưu chính sách mật khẩu')
      });
  }

  loadCorsConfig() {
    this.http.get<CorsConfig>(`${environment.apiUrl}/admin/cors-config`)
      .subscribe({
        next: (res) => this.corsConfig = res,
        error: (err) => console.error('Error loading CORS config', err)
      });
  }

  saveCorsConfig() {
    this.http.put(`${environment.apiUrl}/admin/cors-config`, this.corsConfig)
      .subscribe({
        next: () => alert('Lưu cấu hình CORS thành công! Tác dụng sau vài giây.'),
        error: (err) => alert('Lỗi khi lưu cấu hình CORS')
      });
  }

  loadSecurityConfig() {
    this.http.get<SystemSecurityConfig>(`${environment.apiUrl}/admin/security-config`)
      .subscribe({
        next: (res) => this.securityConfig = res,
        error: (err) => console.error('Error loading security config', err)
      });
  }

  saveSecurityConfig() {
    this.http.put(`${environment.apiUrl}/admin/security-config`, this.securityConfig)
      .subscribe({
        next: () => alert('Lưu cấu hình khóa bảo mật thành công! Tác dụng ngay lập tức.'),
        error: (err) => alert('Lỗi khi lưu cấu hình khóa bảo mật')
      });
  }
}
