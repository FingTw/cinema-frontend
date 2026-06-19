import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '@core/services/movie.service';
import { GenreService } from '@core/services/genre.service';
import { Movie, Genre } from '@core/models/movie.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-movie-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-management.html',
  styleUrl: './movie-management.scss'
})
export class MovieManagementComponent implements OnInit {
  private movieService = inject(MovieService);
  private genreService = inject(GenreService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);
  
  movies: Movie[] = [];
  genresList: Genre[] = [];
  loading = false;
  error = '';

  // Form state
  showModal = false;
  isEditing = false;
  editingId: string | null = null;
  
  movieForm: Movie = {
    title: '',
    description: '',
    durationMinutes: 120,
    releaseDate: '',
    posterUrl: '',
    genreIds: [],
    status: 'COMING_SOON'
  };

  ngOnInit(): void {
    this.loadMovies();
    this.loadGenresList();
  }

  loadGenresList(): void {
    this.genreService.getAdminGenres().subscribe({
      next: (data) => {
        this.genresList = data;
      },
      error: () => {
        this.message.error('Không thể tải danh sách thể loại phim!');
      }
    });
  }

  loadMovies(): void {
    this.loading = true;
    this.error = '';
    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.movies = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Không thể tải danh sách Phim. Vui lòng thử lại!';
        this.loading = false;
      }
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.editingId = null;
    this.movieForm = {
      title: '',
      description: '',
      durationMinutes: 120,
      releaseDate: '',
      posterUrl: '',
      genreIds: [],
      status: 'COMING_SOON'
    };
    this.showModal = true;
  }

  openEditModal(movie: Movie): void {
    this.isEditing = true;
    this.editingId = movie.id!;
    // Map genres objects to genreIds
    const genreIds = movie.genreIds || (movie.genres ? movie.genres.map(g => g.id!) : []);
    this.movieForm = { ...movie, genreIds };
    this.showModal = true;
  }

  toggleGenreSelection(genreId: string): void {
    if (!this.movieForm.genreIds) {
      this.movieForm.genreIds = [];
    }
    const idx = this.movieForm.genreIds.indexOf(genreId);
    if (idx > -1) {
      this.movieForm.genreIds.splice(idx, 1);
    } else {
      this.movieForm.genreIds.push(genreId);
    }
  }

  isGenreSelected(genreId: string): boolean {
    return this.movieForm.genreIds ? this.movieForm.genreIds.includes(genreId) : false;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveMovie(): void {
    if (!this.movieForm.title || !this.movieForm.durationMinutes) {
      this.message.warning('Vui lòng điền đầy đủ Tên phim và Thời lượng!');
      return;
    }

    if (this.isEditing && this.editingId) {
      this.movieService.updateMovie(this.editingId, this.movieForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovies();
        },
        error: (err) => {
          this.message.error('Lỗi khi cập nhật phim!');
        }
      });
    } else {
      this.movieService.createMovie(this.movieForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovies();
        },
        error: (err) => {
          this.message.error('Lỗi khi thêm mới phim!');
        }
      });
    }
  }

  deleteMovie(id: string): void {
    this.modal.confirm({
      nzTitle: 'Cảnh báo',
      nzContent: 'Bạn có chắc chắn muốn xóa phim này không? Mọi suất chiếu liên quan cũng có thể bị ảnh hưởng!',
      nzOnOk: () => {
        this.movieService.deleteMovie(id).subscribe({
          next: () => {
            this.loadMovies();
          },
          error: (err) => {
            this.message.error('Lỗi khi xóa phim!');
          }
        });
      }
    });
  }
}
