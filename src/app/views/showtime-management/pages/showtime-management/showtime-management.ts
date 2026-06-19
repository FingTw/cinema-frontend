import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShowtimeService } from '@core/services/showtime.service';
import { MovieService } from '@core/services/movie.service';
import { FacilityService } from '@core/services/facility.service';
import { ShowtimeDTO, ShowtimeRequest } from '@core/models/showtime.model';
import { Movie } from '@core/models/movie.model';
import { Room } from '@core/models/facility.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-showtime-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './showtime-management.html',
  styleUrl: './showtime-management.scss'
})
export class ShowtimeManagementComponent implements OnInit {
  private showtimeService = inject(ShowtimeService);
  private movieService = inject(MovieService);
  private facilityService = inject(FacilityService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);

  showtimes: ShowtimeDTO[] = [];
  movies: Movie[] = [];
  rooms: Room[] = [];
  loading = false;
  error = '';
  conflictError = '';

  // Form
  showModal = false;
  formMovieId = '';
  formRoomId = '';
  formStartTime = '';
  formPriceStandard = 75000;
  formPriceVip = 120000;
  formPriceCouple = 195000;

  ngOnInit(): void {
    this.loadShowtimes();
    this.loadDropdowns();
  }

  loadShowtimes(): void {
    this.loading = true;
    this.showtimeService.getShowtimes().subscribe({
      next: (data) => {
        this.showtimes = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách suất chiếu';
        this.loading = false;
      }
    });
  }

  loadDropdowns(): void {
    this.movieService.getMovies().subscribe({ next: (d) => this.movies = d });
    this.facilityService.getRooms().subscribe({ next: (d) => this.rooms = d });
  }

  openModal(): void {
    this.showModal = true;
    this.conflictError = '';
    this.formMovieId = '';
    this.formRoomId = '';
    this.formStartTime = '';
    this.formPriceStandard = 75000;
    this.formPriceVip = 120000;
    this.formPriceCouple = 195000;
  }

  closeModal(): void {
    this.showModal = false;
    this.conflictError = '';
  }

  submitShowtime(): void {
    if (!this.formMovieId || !this.formRoomId || !this.formStartTime) {
      this.message.warning('Vui lòng chọn đầy đủ Phim, Phòng chiếu và Giờ bắt đầu');
      return;
    }

    const request: ShowtimeRequest = {
      movieId: this.formMovieId,
      roomId: this.formRoomId,
      startTime: this.formStartTime + ':00', // Append seconds for ISO format
      price: this.formPriceStandard,
      priceVip: this.formPriceVip,
      priceCouple: this.formPriceCouple
    };

    this.conflictError = '';
    this.showtimeService.createShowtime(request).subscribe({
      next: () => {
        this.closeModal();
        this.loadShowtimes();
      },
      error: (err) => {
        if (err.error?.error) {
          this.conflictError = err.error.error;
        } else {
          this.conflictError = 'Có lỗi xảy ra khi tạo suất chiếu!';
        }
      }
    });
  }

  cancelShowtime(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có chắc chắn muốn hủy suất chiếu này?',
      nzOnOk: () => {
        this.showtimeService.cancelShowtime(id).subscribe({
          next: () => this.loadShowtimes()
        });
      }
    });
  }

  deleteShowtime(id: string): void {
    this.modal.confirm({
      nzTitle: 'Cảnh báo nguy hiểm',
      nzContent: 'Xóa vĩnh viễn suất chiếu này?',
      nzOnOk: () => {
        this.showtimeService.deleteShowtime(id).subscribe({
          next: () => this.loadShowtimes()
        });
      }
    });
  }
}
