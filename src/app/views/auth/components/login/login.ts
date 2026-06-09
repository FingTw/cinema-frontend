import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

import { Header } from '@layouts/header/header';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink, Header],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup = this.fb.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  errorMessage: string = '';

  onSubmit() {
    if (this.loginForm.valid) {
      const credentials = {
        username: this.loginForm.value.username?.trim(),
        password: this.loginForm.value.password,
      };
      this.authService.login(credentials).subscribe({
        next: (res) => {
          console.log('Dang nhap thanh cong, Token:', res.token);
          this.router.navigate(['/']); // Chuyển về trang chủ
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Sai tài khoản hoặc mật khẩu!';
        },
      });
    }
  }
}
