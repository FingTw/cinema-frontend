import { Component, OnInit, OnDestroy, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminUserService } from '@core/services/admin-user.service';
import { AdminUser } from '@core/models/user.model';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core/services/auth.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss'
})
export class UserManagement implements OnInit, OnDestroy {
  private adminUserService = inject(AdminUserService);
  public authService = inject(AuthService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);
  
  users: AdminUser[] = [];
  loading = false;
  error = '';
  availableRoles: string[] = [];
  openRolesId: string | null = null; // Track which dropdown is open

  // Permissions Management
  allPermissions: any[] = [];
  selectedUser: AdminUser | null = null;
  tempPermissions: Set<string> = new Set();
  showPermissionsModal = false;

  refreshInterval: any;

  // Helpers for Roles
  @HostListener('document:click')
  closeDropdowns(): void {
    this.openRolesId = null;
  }

  toggleRolesDropdown(userId: string, event: Event): void {
    event.stopPropagation();
    this.openRolesId = this.openRolesId === userId ? null : userId;
  }

  hasRole(user: AdminUser, role: string): boolean {
    if (!user.roles) return false;
    return user.roles.split(',').map(r => r.trim()).includes(role);
  }

  toggleRole(user: AdminUser, role: string): void {
    let rolesArr = user.roles ? user.roles.split(',').filter(r => r.trim() !== '') : [];
    if (rolesArr.includes(role)) {
      rolesArr = rolesArr.filter(r => r !== role);
    } else {
      rolesArr.push(role);
    }
    const newRoles = rolesArr.join(',');
    
    this.adminUserService.changeRole(user.id, newRoles).subscribe({
      next: () => this.loadUsersSilently(),
      error: () => this.message.error('Không thể cập nhật quyền hạn')
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadUsers();
    // Tự động làm mới danh sách mỗi 5 giây để cập nhật trạng thái Online/Offline
    if (typeof window !== 'undefined') {
      this.refreshInterval = setInterval(() => {
        this.loadUsersSilently();
      }, 5000);
    }
    this.loadAllPermissions();
  }

  loadRoles(): void {
    this.adminUserService.getRoles().subscribe({
      next: (roles) => {
        this.availableRoles = roles.map(r => r.name);
      },
      error: (err) => console.error('Failed to load roles', err)
    });
  }

  loadAllPermissions(): void {
    this.adminUserService.getAllPermissions().subscribe({
      next: (data) => this.allPermissions = data,
      error: (err) => console.error('Failed to load permissions', err)
    });
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadUsersSilently(): void {
    this.adminUserService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => console.error('Silent refresh failed', err)
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.adminUserService.getUsers().subscribe({
      next: (data) => {
        console.log('Admin Data Received:', data);
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Không thể kết nối API Backend để lấy danh sách người dùng.';
        this.loading = false;
        console.error('API Error:', err);
      }
    });
  }

  changeRole(user: AdminUser, newRole: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: `Bạn có chắc muốn đổi quyền của ${user.username} thành ${newRole}?`,
      nzOnOk: () => {
        this.adminUserService.changeRole(user.id, newRole).subscribe({
          next: () => this.loadUsers(),
          error: (err) => this.message.error('Lỗi khi đổi quyền')
        });
      }
    });
  }

  toggleBlock(user: AdminUser): void {
    const action = user.isBlocked ? 'mở khóa' : 'khóa';
    this.modal.confirm({
      nzTitle: 'Cảnh báo',
      nzContent: `Bạn có chắc muốn ${action} tài khoản ${user.username}?`,
      nzOnOk: () => {
        this.adminUserService.blockUser(user.id).subscribe({
          next: () => this.loadUsers(),
          error: (err) => this.message.error('Lỗi thao tác')
        });
      }
    });
  }

  kickUser(user: AdminUser): void {
    this.modal.confirm({
      nzTitle: 'Cảnh báo',
      nzContent: `Bạn có chắc muốn kết thúc phiên đăng nhập của ${user.username}?`,
      nzOnOk: () => {
        this.adminUserService.kickUser(user.id).subscribe({
          next: () => this.loadUsers(),
          error: (err) => this.message.error('Lỗi thao tác')
        });
      }
    });
  }

  getOnlineCount(): number {
    return this.users.filter(u => u.isOnline).length;
  }

  // Permissions Modal Logic
  openPermissionsModal(user: AdminUser): void {
    this.selectedUser = user;
    this.tempPermissions = new Set(
      user.permissions ? user.permissions.split(',').map(p => p.trim()).filter(p => p !== '') : []
    );
    this.showPermissionsModal = true;
  }

  closePermissionsModal(): void {
    this.showPermissionsModal = false;
    this.selectedUser = null;
    this.tempPermissions.clear();
  }

  togglePermission(permName: string): void {
    if (this.tempPermissions.has(permName)) {
      this.tempPermissions.delete(permName);
    } else {
      this.tempPermissions.add(permName);
    }
  }

  isPermissionSelected(permName: string): boolean {
    return this.tempPermissions.has(permName);
  }

  savePermissions(): void {
    if (!this.selectedUser) return;

    this.loading = true;
    const permissionsArray = Array.from(this.tempPermissions);
    
    this.adminUserService.updatePermissions(this.selectedUser.id, permissionsArray).subscribe({
      next: () => {
        this.loadUsers();
        this.closePermissionsModal();
        this.message.success('Cập nhật quyền hạn trực tiếp thành công');
      },
      error: (err) => {
        this.loading = false;
        this.message.error('Lỗi khi cập nhật quyền hạn');
      }
    });
  }
}
