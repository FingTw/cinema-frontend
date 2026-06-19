import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminSessionService } from '@core/services/admin-session.service';
import { AuthSession } from '@core/models/user.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-session-management',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './session-management.component.html',
  styleUrls: ['./session-management.component.scss']
})
export class SessionManagementComponent implements OnInit {
  sessions: AuthSession[] = [];
  filteredSessions: AuthSession[] = [];
  loading = false;
  searchTerm = '';

  constructor(
    private sessionService: AdminSessionService,
    private message: NzMessageService,
    private modal: NzModalService
  ) {}

  ngOnInit(): void {
    this.loadSessions();
  }

  loadSessions(): void {
    this.loading = true;
    this.sessionService.getAllSessions().subscribe({
      next: (data) => {
        this.sessions = data;
        this.filterSessions();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching sessions', err);
        this.loading = false;
      }
    });
  }

  filterSessions(): void {
    if (!this.searchTerm.trim()) {
      this.filteredSessions = [...this.sessions];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredSessions = this.sessions.filter(s => 
        (s.username && s.username.toLowerCase().includes(term)) ||
        (s.email && s.email.toLowerCase().includes(term)) ||
        (s.ipAddress && s.ipAddress.toLowerCase().includes(term))
      );
    }
  }

  revokeSession(id: string): void {
    this.modal.confirm({
      nzTitle: 'Cảnh báo',
      nzContent: 'Bạn có chắc chắn muốn thu hồi phiên đăng nhập này? Người dùng sẽ bị đăng xuất ngay lập tức.',
      nzOnOk: () => {
        this.sessionService.revokeSession(id).subscribe({
          next: () => {
            this.loadSessions();
            this.message.success('Đã thu hồi phiên đăng nhập');
          },
          error: (err) => {
            console.error('Error revoking session', err);
            this.message.error('Có lỗi xảy ra khi thu hồi phiên đăng nhập!');
          }
        });
      }
    });
  }
}
