import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

import { Header } from '@layouts/header/header';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink, Header], // Nhớ import RouterLink để click quay về Login
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  policy = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecialChar: true,
  };

  showRequirements = false;

  registerForm: FormGroup = this.fb.group(
    {
      username: ['', [Validators.required, Validators.minLength(4)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordMatchValidator },
  );

  errorMessage: string = '';
  successMessage: string = '';

  ngOnInit() {
    this.authService.getPasswordPolicy().subscribe({
      next: (res: any) => {
        if (res) {
          this.policy = res;
        }
        this.applyPasswordValidator();
      },
      error: (err) => {
        console.warn('Failed to load password policy from IAM, using defaults', err);
        this.applyPasswordValidator();
      }
    });
  }

  private applyPasswordValidator() {
    this.registerForm.get('password')?.setValidators([
      Validators.required,
      this.passwordStrengthValidator()
    ]);
    this.registerForm.get('password')?.updateValueAndValidity();
  }

  passwordStrengthValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.value;
      if (!password) return null;
      
      const hasMinLength = password.length >= this.policy.minLength;
      const hasUppercase = !this.policy.requireUppercase || /[A-Z]/.test(password);
      const hasLowercase = !this.policy.requireLowercase || /[a-z]/.test(password);
      const hasNumber = !this.policy.requireNumber || /[0-9]/.test(password);
      const hasSpecialChar = !this.policy.requireSpecialChar || /[^A-Za-z0-9]/.test(password);
      
      const valid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
      return valid ? null : { passwordStrength: true };
    };
  }

  get isPasswordDirty(): boolean {
    const control = this.registerForm.get('password');
    return !!(control && (control.dirty || control.touched));
  }

  get checks() {
    const password = this.registerForm.get('password')?.value || '';
    return {
      length: password.length >= this.policy.minLength,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };
  }

  // Hàm custom validator kiểm tra mật khẩu khớp nhau
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit() {
    if (this.registerForm.valid) {
      // Bỏ trường confirmPassword ra trước khi gửi xuống BE
      const { confirmPassword, ...registerData } = this.registerForm.value;

      const payload = {
        ...registerData,
        username: registerData.username?.trim(),
        email: registerData.email?.trim(),
      };

      this.authService.register(payload).subscribe({
        next: (res) => {
          this.successMessage = 'Đăng ký thành công! Đang chuyển hướng...';
          setTimeout(() => this.router.navigate(['/login']), 2000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Đăng ký thất bại, vui lòng thử lại!';
        },
      });
    }
  }
}
