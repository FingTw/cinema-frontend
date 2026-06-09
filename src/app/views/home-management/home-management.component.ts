import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Movie } from '@common/models/movie.model';
import { MovieService } from '@core/services/movie.service';
import { NzTabsModule } from 'ng-zorro-antd/tabs';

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
  
  private featuredApiUrl = `${environment.apiUrl}/admin/featured-movies`;
  private bannerApiUrl = `${environment.apiUrl}/admin/banners`;

  // Tab State
  activeTab: 'featured' | 'banners' = 'featured';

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

  // Common UI State
  loading = false;
  error = '';

  ngOnInit(): void {
    this.loadFeaturedMovies();
    this.loadAvailableMovies();
    this.loadBanners();
  }

  // --- TAB ACTION ---
  switchTab(tab: 'featured' | 'banners'): void {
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
      alert('Vui lòng chọn 1 phim!');
      return;
    }
    
    this.http.post<FeaturedMovie>(`${this.featuredApiUrl}/${this.selectedMovieId}`, {}).subscribe({
      next: () => {
        this.closeModal();
        this.loadFeaturedMovies();
      },
      error: (err) => {
        if (err.error && typeof err.error === 'string') {
            alert(err.error);
        } else {
            alert('Lỗi khi ghim phim này!');
        }
      }
    });
  }

  removeFeaturedMovie(id: string): void {
    if (confirm('Bạn có chắc muốn bỏ ghim phim này khỏi Trang Chủ?')) {
      this.http.delete(`${this.featuredApiUrl}/${id}`).subscribe({
        next: () => this.loadFeaturedMovies(),
        error: () => alert('Lỗi khi xóa phim ghim!')
      });
    }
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
        alert('Lỗi khi cập nhật thứ tự!');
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
      alert('Vui lòng nhập tiêu đề banner!');
      return;
    }
    if (!this.newBannerImageUrl || !this.newBannerImageUrl.trim()) {
      alert('Vui lòng nhập URL hình ảnh!');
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
        alert(err.error || 'Lỗi khi thêm banner!');
      }
    });
  }

  removeBanner(id: string): void {
    if (confirm('Bạn có chắc muốn xóa banner này?')) {
      this.http.delete(`${this.bannerApiUrl}/${id}`).subscribe({
        next: () => this.loadBanners(),
        error: () => alert('Lỗi khi xóa banner!')
      });
    }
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
        alert('Lỗi khi cập nhật thứ tự banner!');
        this.loadBanners();
      }
    });
  }
}
