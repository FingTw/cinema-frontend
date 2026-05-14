import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../../../core/services/movie.service';
import { Movie } from '../../domain/models/movie.model';

@Component({
  selector: 'app-movie-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movie-management.html',
  styleUrl: './movie-management.css'
})
export class MovieManagementComponent implements OnInit {
  private movieService = inject(MovieService);
  
  movies: Movie[] = [];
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
    genre: '',
    status: 'COMING_SOON'
  };

  ngOnInit(): void {
    this.loadMovies();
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
      genre: '',
      status: 'COMING_SOON'
    };
    this.showModal = true;
  }

  openEditModal(movie: Movie): void {
    this.isEditing = true;
    this.editingId = movie.id!;
    this.movieForm = { ...movie };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveMovie(): void {
    if (!this.movieForm.title || !this.movieForm.durationMinutes) {
      alert('Vui lòng điền đầy đủ Tên phim và Thời lượng!');
      return;
    }

    if (this.isEditing && this.editingId) {
      this.movieService.updateMovie(this.editingId, this.movieForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovies();
        },
        error: (err) => {
          alert('Lỗi khi cập nhật phim!');
        }
      });
    } else {
      this.movieService.createMovie(this.movieForm).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovies();
        },
        error: (err) => {
          alert('Lỗi khi thêm mới phim!');
        }
      });
    }
  }

  deleteMovie(id: string): void {
    if (confirm('Bạn có chắc chắn muốn xóa phim này không? Mọi suất chiếu liên quan cũng có thể bị ảnh hưởng!')) {
      this.movieService.deleteMovie(id).subscribe({
        next: () => {
          this.loadMovies();
        },
        error: (err) => {
          alert('Lỗi khi xóa phim!');
        }
      });
    }
  }
}
