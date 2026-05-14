import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProfileService, UserProfile } from '../../../../core/services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class ProfileComponent implements OnInit {
  private profileService = inject(ProfileService);

  profile = signal<UserProfile | null>(null);
  loading = signal(true);
  editing = signal(false);
  saving = signal(false);
  editEmail = '';
  message = signal<string | null>(null);
  messageType = signal<'success' | 'error'>('success');

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile.set(data);
        this.editEmail = data.email;
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  startEdit(): void {
    this.editing.set(true);
    this.editEmail = this.profile()?.email || '';
  }

  cancelEdit(): void {
    this.editing.set(false);
    this.editEmail = this.profile()?.email || '';
    this.message.set(null);
  }

  saveProfile(): void {
    this.saving.set(true);
    this.message.set(null);
    this.profileService.updateProfile(this.editEmail).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.editing.set(false);
        this.saving.set(false);
        this.message.set('Cập nhật thành công!');
        this.messageType.set('success');
      },
      error: (err) => {
        this.saving.set(false);
        this.message.set(err.error?.message || 'Lỗi khi cập nhật.');
        this.messageType.set('error');
      }
    });
  }
}
