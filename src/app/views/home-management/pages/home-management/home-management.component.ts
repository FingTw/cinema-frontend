import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Movie } from '@core/models/movie.model';
import { MovieService } from '@core/services/movie.service';
import { AdminPromotionService } from '@core/services/admin-promotion.service';
import { AdminServiceService } from '@core/services/admin-service.service';
import { Promotion } from '@core/models/promotion.model';
import { ServiceItem } from '@core/models/service.model';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

interface FeaturedMovie {
  id: string;
  movie: Movie;
  displayOrder: number;
  createdAt: string;
}

interface AdminBanner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl: string;
  displayOrder: number;
  active: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-home-management',
  standalone: true,
  imports: [CommonModule, FormsModule, NzTabsModule],
  templateUrl: './home-management.component.html',
  styleUrl: './home-management.component.scss'
})
export class HomeManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private movieService = inject(MovieService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);
  
  private featuredApiUrl = `${environment.apiUrl}/admin/featured-movies`;
  private bannerApiUrl = `${environment.apiUrl}/admin/banners`;
  private promotionService = inject(AdminPromotionService);
  private serviceService = inject(AdminServiceService);

  // Tab State
  activeTab: 'featured' | 'banners' | 'promotions' | 'services' = 'featured';

  // Pinned Movies State
  featuredMovies: FeaturedMovie[] = [];
  availableMovies: Movie[] = [];
  showModal = false;
  selectedMovieId = '';

  // Banners State
  banners: AdminBanner[] = [];
  showBannerModal = false;
  newBannerTitle = '';
  newBannerImageUrl = '';
  newBannerLinkUrl = '';

  // Promotions State
  promotions: Promotion[] = [];
  showPromotionModal = false;
  newPromotionTitle = '';
  newPromotionDescription = '';
  newPromotionImageUrl = '';
  newPromotionLinkUrl = '';

  // Services State
  services: ServiceItem[] = [];
  showServiceModal = false;
  newServiceTitle = '';
  newServiceDescription = '';
  newServiceImageUrl = '';
  newServiceLinkUrl = '';

  // Common UI State
  loading = false;
  error = '';

  ngOnInit(): void {
    this.loadFeaturedMovies();
    this.loadAvailableMovies();
    this.loadBanners();
    this.loadPromotions();
    this.loadServices();
  }

  // --- TAB ACTION ---
  switchTab(tab: 'featured' | 'banners' | 'promotions' | 'services'): void {
    this.activeTab = tab;
    this.error = '';
  }

  // --- PINNED MOVIES ACTION ---
  loadFeaturedMovies(): void {
    this.loading = true;
    this.http.get<FeaturedMovie[]>(this.featuredApiUrl).subscribe({
      next: (data) => {
        this.featuredMovies = data.sort((a, b) => a.displayOrder - b.displayOrder);
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách phim ghim.';
        this.loading = false;
      }
    });
  }

  loadAvailableMovies(): void {
    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.availableMovies = data.filter(m => m.status !== 'STOPPED');
      }
    });
  }

  openAddModal(): void {
    this.selectedMovieId = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  addFeaturedMovie(): void {
    if (!this.selectedMovieId) {
      this.message.warning('Vui lòng chọn 1 phim!');
      return;
    }
    
    this.http.post<FeaturedMovie>(`${this.featuredApiUrl}/${this.selectedMovieId}`, {}).subscribe({
      next: () => {
        this.closeModal();
        this.loadFeaturedMovies();
      },
      error: (err) => {
        if (err.error && typeof err.error === 'string') {
            this.message.error(err.error);
        } else {
            this.message.error('Lỗi khi ghim phim này!');
        }
      }
    });
  }

  removeFeaturedMovie(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có chắc muốn bỏ ghim phim này khỏi Trang Chủ?',
      nzOnOk: () => {
        this.http.delete(`${this.featuredApiUrl}/${id}`).subscribe({
          next: () => this.loadFeaturedMovies(),
          error: () => this.message.error('Lỗi khi xóa phim ghim!')
        });
      }
    });
  }

  moveUp(index: number): void {
    if (index === 0) return;
    this.swapAndSave(index, index - 1);
  }

  moveDown(index: number): void {
    if (index === this.featuredMovies.length - 1) return;
    this.swapAndSave(index, index + 1);
  }

  private swapAndSave(idx1: number, idx2: number): void {
    const temp = this.featuredMovies[idx1];
    this.featuredMovies[idx1] = this.featuredMovies[idx2];
    this.featuredMovies[idx2] = temp;

    const orderedIds = this.featuredMovies.map(f => f.id);
    this.http.put(`${this.featuredApiUrl}/reorder`, orderedIds).subscribe({
      next: () => {
        this.featuredMovies.forEach((f, i) => f.displayOrder = i + 1);
      },
      error: () => {
        this.message.error('Lỗi khi cập nhật thứ tự!');
        this.loadFeaturedMovies();
      }
    });
  }

  // --- BANNERS ACTION ---
  loadBanners(): void {
    this.loading = true;
    this.http.get<AdminBanner[]>(this.bannerApiUrl).subscribe({
      next: (data) => {
        this.banners = data.sort((a, b) => a.displayOrder - b.displayOrder);
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách banner quảng cáo.';
        this.loading = false;
      }
    });
  }

  openAddBannerModal(): void {
    this.newBannerTitle = '';
    this.newBannerImageUrl = '';
    this.newBannerLinkUrl = '';
    this.showBannerModal = true;
  }

  closeBannerModal(): void {
    this.showBannerModal = false;
  }

  addBanner(): void {
    if (!this.newBannerTitle || !this.newBannerTitle.trim()) {
      this.message.warning('Vui lòng nhập tiêu đề banner!');
      return;
    }
    if (!this.newBannerImageUrl || !this.newBannerImageUrl.trim()) {
      this.message.warning('Vui lòng nhập URL hình ảnh!');
      return;
    }

    const payload = {
      title: this.newBannerTitle,
      imageUrl: this.newBannerImageUrl,
      linkUrl: this.newBannerLinkUrl
    };

    this.http.post<AdminBanner>(this.bannerApiUrl, payload).subscribe({
      next: () => {
        this.closeBannerModal();
        this.loadBanners();
      },
      error: (err) => {
        this.message.error(err.error || 'Lỗi khi thêm banner!');
      }
    });
  }

  removeBanner(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có chắc muốn xóa banner này?',
      nzOnOk: () => {
        this.http.delete(`${this.bannerApiUrl}/${id}`).subscribe({
          next: () => this.loadBanners(),
          error: () => this.message.error('Lỗi khi xóa banner!')
        });
      }
    });
  }

  moveBannerUp(index: number): void {
    if (index === 0) return;
    this.swapBannersAndSave(index, index - 1);
  }

  moveBannerDown(index: number): void {
    if (index === this.banners.length - 1) return;
    this.swapBannersAndSave(index, index + 1);
  }

  private swapBannersAndSave(idx1: number, idx2: number): void {
    const temp = this.banners[idx1];
    this.banners[idx1] = this.banners[idx2];
    this.banners[idx2] = temp;

    const orderedIds = this.banners.map(b => b.id);
    this.http.put(`${this.bannerApiUrl}/reorder`, orderedIds).subscribe({
      next: () => {
        this.banners.forEach((b, i) => b.displayOrder = i + 1);
      },
      error: () => {
        this.message.error('Lỗi khi cập nhật thứ tự banner!');
        this.loadBanners();
      }
    });
  }

  // --- PROMOTIONS ACTION ---
  loadPromotions(): void {
    this.loading = true;
    this.promotionService.getAllPromotions().subscribe({
      next: (data) => {
        this.promotions = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách khuyến mãi.';
        this.loading = false;
      }
    });
  }

  openAddPromotionModal(): void {
    this.newPromotionTitle = '';
    this.newPromotionDescription = '';
    this.newPromotionImageUrl = '';
    this.newPromotionLinkUrl = '';
    this.showPromotionModal = true;
  }

  closePromotionModal(): void {
    this.showPromotionModal = false;
  }

  addPromotion(): void {
    if (!this.newPromotionTitle || !this.newPromotionTitle.trim()) {
      this.message.warning('Vui lòng nhập tiêu đề khuyến mãi!');
      return;
    }
    if (!this.newPromotionImageUrl || !this.newPromotionImageUrl.trim()) {
      this.message.warning('Vui lòng nhập URL hình ảnh!');
      return;
    }

    const payload: Partial<Promotion> = {
      title: this.newPromotionTitle,
      description: this.newPromotionDescription,
      imageUrl: this.newPromotionImageUrl,
      linkUrl: this.newPromotionLinkUrl,
      displayOrder: this.promotions.length + 1,
      active: true
    };

    this.promotionService.createPromotion(payload).subscribe({
      next: () => {
        this.closePromotionModal();
        this.loadPromotions();
      },
      error: (err) => this.message.error(err.error?.message || 'Lỗi khi thêm khuyến mãi!')
    });
  }

  removePromotion(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có chắc muốn xóa khuyến mãi này?',
      nzOnOk: () => {
        this.promotionService.deletePromotion(id).subscribe({
          next: () => this.loadPromotions(),
          error: () => this.message.error('Lỗi khi xóa khuyến mãi!')
        });
      }
    });
  }

  movePromotionUp(index: number): void {
    if (index === 0) return;
    this.swapPromotionsAndSave(index, index - 1);
  }

  movePromotionDown(index: number): void {
    if (index === this.promotions.length - 1) return;
    this.swapPromotionsAndSave(index, index + 1);
  }

  private swapPromotionsAndSave(idx1: number, idx2: number): void {
    const temp = this.promotions[idx1];
    this.promotions[idx1] = this.promotions[idx2];
    this.promotions[idx2] = temp;

    this.promotions[idx1].displayOrder = idx1 + 1;
    this.promotions[idx2].displayOrder = idx2 + 1;

    this.promotionService.updatePromotion(this.promotions[idx1].id, this.promotions[idx1]).subscribe({
      next: () => {
        this.promotionService.updatePromotion(this.promotions[idx2].id, this.promotions[idx2]).subscribe({
          next: () => this.loadPromotions()
        });
      }
    });
  }

  // --- SERVICES ACTION ---
  loadServices(): void {
    this.loading = true;
    this.serviceService.getAllServices().subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách dịch vụ.';
        this.loading = false;
      }
    });
  }

  openAddServiceModal(): void {
    this.newServiceTitle = '';
    this.newServiceDescription = '';
    this.newServiceImageUrl = '';
    this.newServiceLinkUrl = '';
    this.showServiceModal = true;
  }

  closeServiceModal(): void {
    this.showServiceModal = false;
  }

  addService(): void {
    if (!this.newServiceTitle || !this.newServiceTitle.trim()) {
      this.message.warning('Vui lòng nhập tiêu đề dịch vụ!');
      return;
    }
    if (!this.newServiceImageUrl || !this.newServiceImageUrl.trim()) {
      this.message.warning('Vui lòng nhập URL hình ảnh!');
      return;
    }

    const payload: Partial<ServiceItem> = {
      title: this.newServiceTitle,
      description: this.newServiceDescription,
      imageUrl: this.newServiceImageUrl,
      linkUrl: this.newServiceLinkUrl,
      displayOrder: this.services.length + 1,
      active: true
    };

    this.serviceService.createService(payload).subscribe({
      next: () => {
        this.closeServiceModal();
        this.loadServices();
      },
      error: (err) => this.message.error(err.error?.message || 'Lỗi khi thêm dịch vụ!')
    });
  }

  removeService(id: string): void {
    this.modal.confirm({
      nzTitle: 'Xác nhận',
      nzContent: 'Bạn có chắc muốn xóa dịch vụ này?',
      nzOnOk: () => {
        this.serviceService.deleteService(id).subscribe({
          next: () => this.loadServices(),
          error: () => this.message.error('Lỗi khi xóa dịch vụ!')
        });
      }
    });
  }

  moveServiceUp(index: number): void {
    if (index === 0) return;
    this.swapServicesAndSave(index, index - 1);
  }

  moveServiceDown(index: number): void {
    if (index === this.services.length - 1) return;
    this.swapServicesAndSave(index, index + 1);
  }

  private swapServicesAndSave(idx1: number, idx2: number): void {
    const temp = this.services[idx1];
    this.services[idx1] = this.services[idx2];
    this.services[idx2] = temp;

    this.services[idx1].displayOrder = idx1 + 1;
    this.services[idx2].displayOrder = idx2 + 1;

    this.serviceService.updateService(this.services[idx1].id, this.services[idx1]).subscribe({
      next: () => {
        this.serviceService.updateService(this.services[idx2].id, this.services[idx2]).subscribe({
          next: () => this.loadServices()
        });
      }
    });
  }
}
