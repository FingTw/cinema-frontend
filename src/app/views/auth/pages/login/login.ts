import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { NgIf } from '@angular/common';
import { environment } from '@environments/environment';

import { Header } from '@layouts/header/header';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink, Header],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm: FormGroup = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  errorMessage: string = '';
  isLoading: boolean = false;

  ngOnInit() {
    if (typeof window !== 'undefined') {
      // Kiem tra parameters trong URL xem co ma code tu Keycloak redirect ve khong
      this.route.queryParams.subscribe(params => {
        const code = params['code'];
        if (code) {
          this.exchangeCodeAndLogin(code);
        }
      });
    }
  }

  loginWithSSO() {
    if (typeof window !== 'undefined') {
      const issuer = environment.keycloak.issuer;
      const clientId = environment.keycloak.clientId;
      const redirectUri = window.location.origin + '/login';
      const authUrl = `${issuer}/protocol/openid-connect/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email`;
      window.location.href = authUrl;
    }
  }

  private exchangeCodeAndLogin(code: string) {
    if (typeof window !== 'undefined') {
      this.isLoading = true;
      this.loginForm.disable();
      this.errorMessage = '';
      const redirectUri = window.location.origin + '/login';
      this.authService.loginSSO(code, redirectUri).subscribe({
        next: (res) => {
          console.log('Dang nhap SSO thanh cong. Xin chao:', res.username);
          this.router.navigate(['/']); // Chuyen ver trang chu
        },
        error: (err) => {
          this.isLoading = false;
          this.loginForm.enable();
          this.errorMessage = err.error?.message || 'Xac thuc SSO that bai!';
        }
      });
    }
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.loginForm.disable();
      this.errorMessage = '';
      const credentials = {
        username: this.loginForm.value.username?.trim(),
        password: this.loginForm.value.password,
      };
      this.authService.login(credentials).subscribe({
        next: (res) => {
          console.log('Dang nhap thanh cong. Xin chao:', res.username);
          this.router.navigate(['/']); // Chuyển về trang chủ
        },
        error: (err) => {
          this.isLoading = false;
          this.loginForm.enable();
          this.errorMessage = err.error?.message || 'Sai tài khoản hoặc mật khẩu!';
        },
      });
    }
  }
}
