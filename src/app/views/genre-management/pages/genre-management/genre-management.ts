import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GenreService } from '@core/services/genre.service';
import { Genre } from '@core/models/movie.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-genre-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './genre-management.html',
  styleUrl: './genre-management.scss'
})
export class GenreManagementComponent implements OnInit {
  private genreService = inject(GenreService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);

  genres: Genre[] = [];
  loading = false;
  showModal = false;
  isEditing = false;
  editingId: string | null = null;

  genreForm: Genre = {
    name: '',
    code: ''
  };

  ngOnInit(): void {
    this.loadGenres();
  }

  loadGenres(): void {
    this.loading = true;
    this.genreService.getAdminGenres().subscribe({
      next: (data) => {
        this.genres = data;
        this.loading = false;
      },
      error: () => {
        this.message.error('Không thể tải danh sách thể loại phim!');
        this.loading = false;
      }
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.genreForm = {
      name: '',
      code: ''
    };
    this.showModal = true;
  }

  openEditModal(genre: Genre): void {
    this.isEditing = true;
    this.editingId = genre.id!;
    this.genreForm = { ...genre };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveGenre(): void {
    if (!this.genreForm.name) {
      this.message.warning('Vui lòng điền tên thể loại!');
      return;
    }

    if (this.isEditing && this.editingId) {
      this.genreService.updateGenre(this.editingId, this.genreForm).subscribe({
        next: () => {
          this.message.success('Cập nhật thể loại thành công!');
          this.closeModal();
          this.loadGenres();
        },
        error: (err) => {
          this.message.error(err.error?.message || 'Lỗi khi cập nhật thể loại!');
        }
      });
    } else {
      this.genreService.createGenre(this.genreForm).subscribe({
        next: () => {
          this.message.success('Thêm thể loại thành công!');
          this.closeModal();
          this.loadGenres();
        },
        error: (err) => {
          this.message.error(err.error?.message || 'Lỗi khi thêm thể loại!');
        }
      });
    }
  }

  deleteGenre(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa',
      nzContent: 'Bạn có chắc chắn muốn xóa thể loại phim này? Các liên kết phim liên quan sẽ bị gỡ bỏ!',
      nzOnOk: () => {
        this.genreService.deleteGenre(id).subscribe({
          next: () => {
            this.message.success('Xóa thể loại thành công!');
            this.loadGenres();
          },
          error: () => {
            this.message.error('Lỗi khi xóa thể loại phim!');
          }
        });
      }
    });
  }
}
