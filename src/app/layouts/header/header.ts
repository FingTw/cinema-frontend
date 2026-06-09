import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NzDropDownModule, NzIconModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  authService = inject(AuthService);

  hasRole(role: string): boolean {
    const roles = this.authService.currentUserRole();
    if (!roles) return false;
    if (Array.isArray(roles)) {
      return roles.includes(role);
    }
    if (typeof roles === 'string') {
      return roles.includes(role);
    }
    return false;
  }
}
