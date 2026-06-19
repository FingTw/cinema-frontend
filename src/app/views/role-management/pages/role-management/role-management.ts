import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminUserService } from '@core/services/admin-user.service';
import { AdminRole } from '@core/models/user.model';
import { AuthService } from '@core/services/auth.service';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, FormsModule, NzTabsModule],
  templateUrl: './role-management.html',
  styleUrl: './role-management.scss'
})
export class RoleManagementComponent implements OnInit {
  private adminUserService = inject(AdminUserService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);
  public authService = inject(AuthService);

  roles: AdminRole[] = [];
  permissions: any[] = [];
  loading = false;
  error = '';
  successMessage = '';

  activeTab: 'matrix' | 'roles' | 'permissions' = 'matrix';

  // Các role hệ thống mặc định (tên clean, không prefix ROLE_)
  private readonly PROTECTED_ROLE_NAMES = new Set(['ADMIN', 'STAFF', 'USER']);

  // Role Filtering in Matrix
  selectedRoleIds: Set<string> = new Set();
  
  // Collapse/Expand state for permission groups in Matrix
  expandedGroups: { [key: string]: boolean } = {
    'USER': true,
    'MOVIE': true,
    'SHOWTIME': true,
    'FACILITY': true,
    'BOOKING': true,
    'SYSTEM': true,
    'OTHER': true
  };

  // State for Create Role Modal
  showCreateRoleModal = false;
  newRoleName = '';
  newRolePermissions: Set<string> = new Set();

  categoryNames: { [key: string]: string } = {
    'USER': 'Quản lý Người dùng',
    'MOVIE': 'Quản lý Phim ảnh',
    'SHOWTIME': 'Quản lý Suất chiếu',
    'FACILITY': 'Quản lý Cơ sở vật chất',
    'BOOKING': 'Quản lý Đặt vé',
    'SYSTEM': 'Cấu hình Hệ thống',
    'OTHER': 'Quyền hạn khác'
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = '';
    
    // Load roles
    this.adminUserService.getRoles().subscribe({
      next: (rolesData) => {
        this.roles = rolesData;
        
        // Mặc định chọn hiển thị tất cả vai trò
        if (this.selectedRoleIds.size === 0) {
          this.roles.forEach(r => this.selectedRoleIds.add(r.id));
        }
        
        // Load permissions
        this.adminUserService.getAllPermissions().subscribe({
          next: (permsData) => {
            this.permissions = permsData;
            this.loading = false;
          },
          error: (err) => {
            this.error = 'Không thể tải danh sách quyền hạn hệ thống.';
            this.loading = false;
            console.error('Permissions load error:', err);
          }
        });
      },
      error: (err) => {
        this.error = 'Không thể tải danh sách vai trò từ hệ thống.';
        this.loading = false;
        console.error('Roles load error:', err);
      }
    });
  }

  toggleGroup(category: string): void {
    this.expandedGroups[category] = !this.expandedGroups[category];
  }

  toggleRoleFilter(roleId: string): void {
    if (this.selectedRoleIds.has(roleId)) {
      if (this.selectedRoleIds.size > 1) { // Giữ lại ít nhất 1 role để hiển thị
        this.selectedRoleIds.delete(roleId);
      }
    } else {
      this.selectedRoleIds.add(roleId);
    }
  }

  showAllRoles(): void {
    this.roles.forEach(r => this.selectedRoleIds.add(r.id));
  }

  hideAllRoles(): void {
    const adminRole = this.roles.find(r => this.isAdminRole(r.name));
    this.selectedRoleIds.clear();
    if (adminRole) {
      this.selectedRoleIds.add(adminRole.id);
    } else if (this.roles.length > 0) {
      this.selectedRoleIds.add(this.roles[0].id);
    }
  }

  getFilteredRoles(): AdminRole[] {
    return this.roles.filter(r => this.selectedRoleIds.has(r.id));
  }

  getGroupedPermissions() {
    const groups: { category: string, displayName: string, permissions: any[] }[] = [];
    const map: { [key: string]: any[] } = {};

    this.permissions.forEach(p => {
      const category = p.name.split('_')[0];
      const groupKey = this.categoryNames[category] ? category : 'OTHER';
      if (!map[groupKey]) {
        map[groupKey] = [];
      }
      map[groupKey].push(p);
    });

    Object.keys(this.categoryNames).forEach(key => {
      if (map[key] && map[key].length > 0) {
        groups.push({
          category: key,
          displayName: this.categoryNames[key],
          permissions: map[key]
        });
      }
    });

    if (map['OTHER'] && map['OTHER'].length > 0 && !groups.some(g => g.category === 'OTHER')) {
      groups.push({
        category: 'OTHER',
        displayName: this.categoryNames['OTHER'],
        permissions: map['OTHER']
      });
    }

    return groups;
  }

  // Matrix actions
  hasPermission(role: AdminRole, permName: string): boolean {
    return role.permissions && role.permissions.includes(permName);
  }

  /** Chuẩn hóa tên role: strip prefix ROLE_, trim, uppercase */
  private normalizeRoleName(name: string): string {
    let n = name.trim().toUpperCase();
    if (n.startsWith('ROLE_')) n = n.substring(5);
    return n;
  }

  isSystemRole(roleName: string): boolean {
    return this.PROTECTED_ROLE_NAMES.has(this.normalizeRoleName(roleName));
  }

  isAdminRole(roleName: string): boolean {
    return this.normalizeRoleName(roleName) === 'ADMIN';
  }

  isStaffRole(roleName: string): boolean {
    return this.normalizeRoleName(roleName) === 'STAFF';
  }

  toggleMatrixPermission(role: AdminRole, permName: string): void {
    if (this.isAdminRole(role.name)) {
      this.showToast('Không thể thay đổi quyền hạn của quản trị viên cấp cao (' + role.name + ')', true);
      return;
    }

    let updatedPermissions = [...role.permissions];
    if (updatedPermissions.includes(permName)) {
      updatedPermissions = updatedPermissions.filter(p => p !== permName);
    } else {
      updatedPermissions.push(permName);
    }

    this.loading = true;
    this.adminUserService.updatePermissions(role.id, updatedPermissions).subscribe({
      next: (updatedRole) => {
        // Cập nhật lại list vai trò tại client
        this.roles = this.roles.map(r => r.id === role.id ? updatedRole : r);
        this.loading = false;
        this.showToast(`Đã cập nhật quyền ${permName} cho vai trò ${role.name}`);
      },
      error: (err) => {
        this.loading = false;
        this.showToast('Lỗi khi cập nhật quyền hạn vai trò', true);
        console.error('Update role permissions error:', err);
      }
    });
  }

  // Create Role actions
  openCreateRoleModal(): void {
    this.newRoleName = '';
    this.newRolePermissions.clear();
    this.showCreateRoleModal = true;
  }

  closeCreateRoleModal(): void {
    this.showCreateRoleModal = false;
  }

  toggleNewRolePermission(permName: string): void {
    if (this.newRolePermissions.has(permName)) {
      this.newRolePermissions.delete(permName);
    } else {
      this.newRolePermissions.add(permName);
    }
  }

  saveNewRole(): void {
    let name = this.newRoleName.trim().toUpperCase();
    if (!name) {
      this.message.warning('Vui lòng nhập tên vai trò');
      return;
    }

    // Strip prefix ROLE_ nếu user nhập vào, chỉ lưu tên clean
    if (name.startsWith('ROLE_')) {
      name = name.substring(5);
    }

    // Chỉ cho phép ký tự chữ, số và underscore
    if (!/^[A-Z0-9_]+$/.test(name)) {
      this.message.warning('Tên vai trò chỉ được chứa chữ cái, số và dấu gạch dưới');
      return;
    }

    // Check trùng lặp
    if (this.roles.some(r => this.normalizeRoleName(r.name) === name)) {
      this.message.warning('Vai trò này đã tồn tại');
      return;
    }

    this.loading = true;
    const permissionsArray = Array.from(this.newRolePermissions);

    this.adminUserService.createRole(name, permissionsArray).subscribe({
      next: (newRole) => {
        this.roles.push(newRole);
        this.closeCreateRoleModal();
        this.loading = false;
        this.showToast(`Đã tạo vai trò ${name} thành công`);
      },
      error: (err) => {
        this.loading = false;
        this.message.error('Lỗi khi tạo vai trò mới');
        console.error('Create role error:', err);
      }
    });
  }

  deleteRole(role: AdminRole): void {
    if (this.isSystemRole(role.name)) {
      this.message.error('Không thể xóa các vai trò mặc định cốt lõi của hệ thống.');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Cảnh báo',
      nzContent: `Bạn có chắc chắn muốn xóa vai trò "${role.name}"? Thao tác này sẽ tước quyền toàn bộ tài khoản đang thuộc vai trò này.`,
      nzOnOk: () => {
        this.loading = true;
        this.adminUserService.deleteRole(role.id).subscribe({
          next: () => {
            this.roles = this.roles.filter(r => r.id !== role.id);
            this.loading = false;
            this.showToast(`Đã xóa vai trò ${role.name}`);
          },
          error: (err) => {
            this.loading = false;
            this.message.error('Lỗi khi xóa vai trò');
            console.error('Delete role error:', err);
          }
        });
      }
    });
  }

  // Toast helper
  showToast(message: string, isError = false): void {
    if (isError) {
      this.error = message;
      setTimeout(() => this.error = '', 4000);
    } else {
      this.successMessage = message;
      setTimeout(() => this.successMessage = '', 4000);
    }
  }
}
