import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FacilityService } from '@core/services/facility.service';
import { CinemaComplex, Cinema } from '@core/models/facility.model';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-cinema-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cinema-management.html',
  styleUrl: './cinema-management.scss'
})
export class CinemaManagementComponent implements OnInit {
  private facilityService = inject(FacilityService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);

  complexes: CinemaComplex[] = [];
  cinemas: Cinema[] = [];
  selectedComplex: CinemaComplex | null = null;
  loadingComplexes = false;
  loadingCinemas = false;

  // Modals state
  showComplexModal = false;
  isEditingComplex = false;
  complexForm: CinemaComplex = { name: '', description: '' };

  showCinemaModal = false;
  isEditingCinema = false;
  cinemaForm: Cinema = { name: '', address: '', complexId: '' };

  ngOnInit(): void {
    this.loadComplexes();
  }

  loadComplexes(): void {
    this.loadingComplexes = true;
    this.facilityService.getAdminComplexes().subscribe({
      next: (data) => {
        this.complexes = data;
        this.loadingComplexes = false;
        if (this.complexes.length > 0 && !this.selectedComplex) {
          this.selectComplex(this.complexes[0]);
        }
      },
      error: () => {
        this.message.error('Không thể tải danh sách cụm rạp!');
        this.loadingComplexes = false;
      }
    });
  }

  selectComplex(complex: CinemaComplex): void {
    this.selectedComplex = complex;
    this.loadCinemasByComplex(complex.id!);
  }

  loadCinemasByComplex(complexId: string): void {
    this.loadingCinemas = true;
    this.facilityService.getAdminCinemas().subscribe({
      next: (data) => {
        // Lọc cinemas ở client hoặc qua API của admin nếu cần.
        // Để nhất quán, lọc theo complexId
        this.cinemas = data.filter(c => c.complexId === complexId);
        this.loadingCinemas = false;
      },
      error: () => {
        this.message.error('Không thể tải danh sách rạp chiếu!');
        this.loadingCinemas = false;
      }
    });
  }

  // --- COMPLEX CRUD ---

  openAddComplexModal(): void {
    this.isEditingComplex = false;
    this.complexForm = { name: '', description: '' };
    this.showComplexModal = true;
  }

  openEditComplexModal(complex: CinemaComplex, ev: Event): void {
    ev.stopPropagation(); // Ngăn sự kiện click chọn complex
    this.isEditingComplex = true;
    this.complexForm = { ...complex };
    this.showComplexModal = true;
  }

  saveComplex(): void {
    if (!this.complexForm.name) {
      this.message.warning('Vui lòng điền tên cụm rạp!');
      return;
    }

    if (this.isEditingComplex && this.complexForm.id) {
      this.facilityService.updateComplex(this.complexForm.id, this.complexForm).subscribe({
        next: (res) => {
          this.message.success('Cập nhật cụm rạp thành công!');
          this.showComplexModal = false;
          this.loadComplexes();
          if (this.selectedComplex?.id === res.id) {
            this.selectedComplex = res;
          }
        },
        error: () => this.message.error('Lỗi cập nhật cụm rạp!')
      });
    } else {
      this.facilityService.createComplex(this.complexForm).subscribe({
        next: (res) => {
          this.message.success('Thêm cụm rạp thành công!');
          this.showComplexModal = false;
          this.loadComplexes();
          this.selectComplex(res);
        },
        error: () => this.message.error('Lỗi tạo cụm rạp!')
      });
    }
  }

  deleteComplex(id: string, ev: Event): void {
    ev.stopPropagation();
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa cụm rạp',
      nzContent: 'Bạn có chắc chắn muốn xóa cụm rạp này không? Toàn bộ rạp chiếu và phòng chiếu trực thuộc sẽ bị ảnh hưởng!',
      nzOnOk: () => {
        this.facilityService.deleteComplex(id).subscribe({
          next: () => {
            this.message.success('Xóa cụm rạp thành công!');
            this.selectedComplex = null;
            this.cinemas = [];
            this.loadComplexes();
          },
          error: () => this.message.error('Lỗi khi xóa cụm rạp!')
        });
      }
    });
  }

  // --- CINEMA CRUD ---

  openAddCinemaModal(): void {
    if (!this.selectedComplex) {
      this.message.warning('Vui lòng chọn hoặc tạo một cụm rạp trước!');
      return;
    }
    this.isEditingCinema = false;
    this.cinemaForm = { name: '', address: '', complexId: this.selectedComplex.id! };
    this.showCinemaModal = true;
  }

  openEditCinemaModal(cinema: Cinema): void {
    this.isEditingCinema = true;
    this.cinemaForm = { ...cinema };
    this.showCinemaModal = true;
  }

  saveCinema(): void {
    if (!this.cinemaForm.name || !this.cinemaForm.address) {
      this.message.warning('Vui lòng điền đầy đủ thông tin Tên rạp và Địa chỉ!');
      return;
    }

    if (this.isEditingCinema && this.cinemaForm.id) {
      this.facilityService.updateCinema(this.cinemaForm.id, this.cinemaForm).subscribe({
        next: () => {
          this.message.success('Cập nhật rạp chiếu thành công!');
          this.showCinemaModal = false;
          if (this.selectedComplex) {
            this.loadCinemasByComplex(this.selectedComplex.id!);
          }
        },
        error: () => this.message.error('Lỗi cập nhật rạp chiếu!')
      });
    } else {
      this.facilityService.createCinema(this.cinemaForm).subscribe({
        next: () => {
          this.message.success('Thêm rạp chiếu thành công!');
          this.showCinemaModal = false;
          if (this.selectedComplex) {
            this.loadCinemasByComplex(this.selectedComplex.id!);
          }
        },
        error: () => this.message.error('Lỗi thêm rạp chiếu!')
      });
    }
  }

  deleteCinema(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận xóa rạp chiếu',
      nzContent: 'Bạn có chắc chắn muốn xóa rạp chiếu phim này? Tất cả các phòng chiếu trực thuộc sẽ bị xóa theo!',
      nzOnOk: () => {
        this.facilityService.deleteCinema(id).subscribe({
          next: () => {
            this.message.success('Xóa rạp chiếu thành công!');
            if (this.selectedComplex) {
              this.loadCinemasByComplex(this.selectedComplex.id!);
            }
          },
          error: () => this.message.error('Lỗi khi xóa rạp chiếu!')
        });
      }
    });
  }
}
