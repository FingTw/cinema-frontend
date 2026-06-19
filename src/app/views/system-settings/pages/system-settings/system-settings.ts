import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { NzMessageService } from 'ng-zorro-antd/message';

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
    <div class="space-y-6">
      <!-- Header Card -->
      <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 class="text-xl font-bold text-slate-900">Cấu hình hệ thống</h2>
        <p class="text-xs font-medium text-slate-500 mt-1">Quản lý các thiết lập bảo mật, CORS và chính sách mật khẩu của hệ thống rạp chiếu phim.</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Password Policy Card -->
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div class="pb-3 border-b border-slate-100 mb-4">
              <h3 class="font-bold text-slate-900 text-sm">Chính sách mật khẩu</h3>
            </div>
            <p class="text-xs text-slate-400 font-medium mb-5">Cấu hình độ dài và độ phức tạp của mật khẩu người dùng khi đăng ký tài khoản.</p>
            
            <form (ngSubmit)="savePasswordPolicy()" *ngIf="passwordPolicy" class="space-y-4">
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Độ dài tối thiểu</label>
                <input type="number" [(ngModel)]="passwordPolicy.minLength" name="minLength" min="4" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900">
              </div>
              
              <div class="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200/60">
                <label class="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700">
                  <input type="checkbox" [(ngModel)]="passwordPolicy.requireUppercase" name="requireUppercase" class="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4">
                  <span>Yêu cầu chữ hoa (A-Z)</span>
                </label>
                
                <label class="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700">
                  <input type="checkbox" [(ngModel)]="passwordPolicy.requireLowercase" name="requireLowercase" class="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4">
                  <span>Yêu cầu chữ thường (a-z)</span>
                </label>
                
                <label class="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700">
                  <input type="checkbox" [(ngModel)]="passwordPolicy.requireNumber" name="requireNumber" class="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4">
                  <span>Yêu cầu chữ số (0-9)</span>
                </label>
                
                <label class="flex items-center space-x-3 cursor-pointer text-xs font-semibold text-slate-700">
                  <input type="checkbox" [(ngModel)]="passwordPolicy.requireSpecialChar" name="requireSpecialChar" class="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4">
                  <span>Yêu cầu ký tự đặc biệt (@, #, $, ...)</span>
                </label>
              </div>
            </form>
          </div>
          <div class="mt-5">
            <button (click)="savePasswordPolicy()" type="button" class="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md py-2.5 transition-colors shadow-sm">
              Lưu Chính Sách Mật Khẩu
            </button>
          </div>
        </div>

        <!-- CORS Config Card -->
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div class="pb-3 border-b border-slate-100 mb-4">
              <h3 class="font-bold text-slate-900 text-sm">Cấu hình CORS (Public APIs)</h3>
            </div>
            <p class="text-xs text-slate-400 font-medium mb-5">Thiết lập nguồn truy cập ngoài hệ thống (Cross-Origin Resource Sharing) cho trình duyệt.</p>
            
            <form (ngSubmit)="saveCorsConfig()" *ngIf="corsConfig" class="space-y-4">
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Allowed Origins</label>
                <input type="text" [(ngModel)]="corsConfig.allowedOrigins" name="allowedOrigins" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900" placeholder="http://localhost:4200, https://my-cinema.com">
                <small class="text-xs text-slate-400 font-medium block mt-1">* Cách nhau bởi dấu phẩy, dùng * để cho phép tất cả.</small>
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Allowed Methods</label>
                <input type="text" [(ngModel)]="corsConfig.allowedMethods" name="allowedMethods" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900" placeholder="GET,POST,PUT,DELETE,OPTIONS">
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Allowed Headers</label>
                <input type="text" [(ngModel)]="corsConfig.allowedHeaders" name="allowedHeaders" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900" placeholder="*">
              </div>
            </form>
          </div>
          <div class="mt-5">
            <button (click)="saveCorsConfig()" type="button" class="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md py-2.5 transition-colors shadow-sm">
              Lưu Cấu Hình CORS
            </button>
          </div>
        </div>

        <!-- Security Config Card -->
        <div class="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div class="pb-3 border-b border-slate-100 mb-4">
            <h3 class="font-bold text-slate-900 text-sm">Cấu hình Khóa & API Key bảo vệ (Security Settings)</h3>
          </div>
          <p class="text-xs text-slate-400 font-medium mb-5">Thiết lập Client Key và danh sách đường dẫn cần bảo vệ tại API Gateway.</p>
          
          <form (ngSubmit)="saveSecurityConfig()" *ngIf="securityConfig" class="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div class="md:col-span-12 space-y-1.5">
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">API Key / Client Key (Khóa xác thực phía Frontend Client)</label>
              <input type="text" [(ngModel)]="securityConfig.clientKey" name="clientKey" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900 font-mono font-semibold" placeholder="my-secret-dev-api-key">
            </div>
            <div class="md:col-span-6 space-y-1.5">
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gateway Protected Paths (Yêu cầu API Key ở Gateway)</label>
              <textarea [(ngModel)]="securityConfig.gatewayProtectedPaths" name="gatewayProtectedPaths" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900 font-mono text-xs" rows="3" placeholder="/api/v1/auth/login,/api/v1/auth/register"></textarea>
              <small class="text-xs text-slate-400 font-medium block mt-1">* Các đường dẫn cần bảo vệ, phân cách bằng dấu phẩy.</small>
            </div>
            <div class="md:col-span-6 space-y-1.5">
              <label class="text-xs font-bold text-slate-700 uppercase tracking-wider block">Service Bypass Paths (Bỏ qua kiểm tra ở Microservices)</label>
              <textarea [(ngModel)]="securityConfig.serviceBypassPaths" name="serviceBypassPaths" class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900 font-mono text-xs" rows="3" placeholder="/actuator,/api/v1/movies"></textarea>
              <small class="text-xs text-slate-400 font-medium block mt-1">* Đường dẫn nội bộ hoặc công khai, phân cách bằng dấu phẩy.</small>
            </div>
            <div class="md:col-span-12 mt-2">
              <button type="submit" class="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md py-2.5 transition-colors shadow-sm">
                Lưu Cấu Hình Khóa Bảo Mật
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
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

  private http = inject(HttpClient);
  private message = inject(NzMessageService);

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
        next: () => this.message.success('Lưu chính sách mật khẩu thành công!'),
        error: (err) => this.message.error('Lỗi khi lưu chính sách mật khẩu')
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
        next: () => this.message.success('Lưu cấu hình CORS thành công! Tác động sau vài giây.'),
        error: (err) => this.message.error('Lỗi khi lưu cấu hình CORS')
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
        next: () => this.message.success('Lưu cấu hình khóa bảo mật thành công! Tác động ngay lập tức.'),
        error: (err) => this.message.error('Lỗi khi lưu cấu hình khóa bảo mật')
      });
  }
}
