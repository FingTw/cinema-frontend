import { Component, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicMovieService, PublicMovie, Banner } from '@core/services/public-movie.service';
import { PublicHomeService } from '@core/services/public-home.service';
import { Promotion } from '@core/models/promotion.model';
import { ServiceItem } from '@core/models/service.model';

import { MovieGridComponent } from '@components/movie-grid/movie-grid';
import { CinemaButton } from '@components/cinema-button/cinema-button';
import { Header } from '@layouts/header/header';
import { Footer } from '@layouts/footer/footer';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, MovieGridComponent, Header, Footer, RouterLink, CinemaButton],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage implements OnInit, OnDestroy {
  private movieService = inject(PublicMovieService);
  private homeService = inject(PublicHomeService);
  private platformId = inject(PLATFORM_ID);

  movies: PublicMovie[] = [];
  showingMovies: PublicMovie[] = [];
  comingSoonMovies: PublicMovie[] = [];
  topMovies: PublicMovie[] = []; // Giới hạn 4 phim cho Carousel
  featuredMovie: PublicMovie | null = null;
  scrollOffset = 0;

  banners: Banner[] = [];
  currentBannerIndex = 0;
  private bannerInterval: any;

  // Poster fallback nếu không có ảnh
  readonly defaultPoster = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&q=80';

  // Danh sách poster demo cho phim không có ảnh
  readonly demoPosterPool = [
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&q=80',
    'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500&q=80',
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80',
    'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500&q=80',
    'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=500&q=80',
    'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=500&q=80',
  ];

  ngOnInit(): void {
    this.movieService.getHomeOverview().subscribe({
      next: (data) => {
        this.movies = data.movies || [];
        this.showingMovies = this.movies.filter(m => m.status === 'SHOWING');
        this.comingSoonMovies = this.movies.filter(m => m.status === 'COMING_SOON');
        this.topMovies = data.topMovies || [];
        this.featuredMovie = data.featuredMovie || null;
      },
      error: () => {
        // Nếu API lỗi → dùng data demo
        this.movies = this.generateDemoMovies();
        this.showingMovies = this.movies.filter(m => m.status === 'SHOWING');
        this.comingSoonMovies = this.movies.filter(m => m.status === 'COMING_SOON');
        this.topMovies = this.movies.slice(0, 4);
        this.featuredMovie = this.movies[0];
      }
    });

    this.loadBanners();
    this.loadPromotionsAndServices();
  }

  ngOnDestroy(): void {
    this.stopBannerAutoPlay();
  }

  loadBanners(): void {
    this.movieService.getBanners().subscribe({
      next: (res) => {
        this.banners = res || [];
        if (this.banners.length > 0) {
          this.startBannerAutoPlay();
        } else {
          this.banners = this.generateDemoBanners();
          this.startBannerAutoPlay();
        }
      },
      error: () => {
        this.banners = this.generateDemoBanners();
        this.startBannerAutoPlay();
      }
    });
  }

  loadPromotionsAndServices(): void {
    this.homeService.getPromotions().subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.promotions = res;
        }
      },
      error: (err) => console.error('Failed to load promotions', err)
    });

    this.homeService.getServices().subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.services = res;
        }
      },
      error: (err) => console.error('Failed to load services', err)
    });
  }

  private generateDemoBanners(): Banner[] {
    return [
      {
        id: 'demo-b1',
        title: 'BOM TẤN CỰC HOT THÁNG NÀY - HẬU DUỆ MẶT TRỜI BẢN ĐIỆN ẢNH',
        imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1600&q=80',
        linkUrl: '#',
        displayOrder: 1,
        createdAt: ''
      },
      {
        id: 'demo-b2',
        title: 'THỨ HAI VUI VẺ - ĐỒNG GIÁ VÉ CHỈ VỚI 45K TOÀN QUỐC',
        imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&q=80',
        linkUrl: '#',
        displayOrder: 2,
        createdAt: ''
      },
      {
        id: 'demo-b3',
        title: 'KHAI TRƯƠNG KIDZONE MỚI - MIỄN PHÍ VÉ CHO TRẺ EM DƯỚI 6 TUỔI',
        imageUrl: 'https://images.unsplash.com/photo-1566579090262-51cde5ada42b?w=1600&q=80',
        linkUrl: '#',
        displayOrder: 3,
        createdAt: ''
      }
    ];
  }

  nextBanner(): void {
    if (this.banners.length === 0) return;
    this.currentBannerIndex = (this.currentBannerIndex + 1) % this.banners.length;
  }

  prevBanner(): void {
    if (this.banners.length === 0) return;
    this.currentBannerIndex = (this.currentBannerIndex - 1 + this.banners.length) % this.banners.length;
  }

  setBanner(index: number): void {
    this.currentBannerIndex = index;
  }

  startBannerAutoPlay(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopBannerAutoPlay();
    this.bannerInterval = setInterval(() => {
      this.nextBanner();
    }, 5000);
  }

  stopBannerAutoPlay(): void {
    if (this.bannerInterval) {
      clearInterval(this.bannerInterval);
    }
  }

  getPoster(movie: PublicMovie, index: number): string {
    if (movie.posterUrl && movie.posterUrl.startsWith('http')) return movie.posterUrl;
    return this.demoPosterPool[index % this.demoPosterPool.length];
  }

  getFeaturedBg(): string {
    if (!this.featuredMovie) return '';
    const poster = this.featuredMovie.posterUrl?.startsWith('http')
      ? this.featuredMovie.posterUrl
      : this.demoPosterPool[0];
    return poster;
  }

  selectFeatured(movie: PublicMovie): void {
    this.featuredMovie = movie;
  }

  scrollLeft(): void {
    this.scrollOffset = Math.max(this.scrollOffset - 300, 0);
  }

  scrollRight(): void {
    const maxScroll = Math.max(0, this.movies.length * 200 - 900);
    this.scrollOffset = Math.min(this.scrollOffset + 300, maxScroll);
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'SHOWING': return 'Đang chiếu';
      case 'COMING_SOON': return 'Sắp chiếu';
      case 'STOPPED': return 'Ngừng chiếu';
      default: return status;
    }
  }

  private generateDemoMovies(): PublicMovie[] {
    const titles = [
      'Đình "Thính" Là Yêu', 'Tử Vũ Trụ: Ballerina',
      'Biệt Đội Sấm Sét', 'Dế Mèn Phiêu Lưu',
      'Buôn Thần Bán Thánh', 'Năm Mười', 'Thám Tử Kỳ An'
    ];
    return titles.map((t, i) => ({
      id: `demo-${i}`,
      title: t,
      description: 'Phim bom tấn đặc sắc không thể bỏ lỡ. Đặt vé ngay hôm nay!',
      durationMinutes: 90 + i * 10,
      releaseDate: '2026-05-01',
      posterUrl: this.demoPosterPool[i],
      genre: ['Hành động', 'Kinh dị', 'Hài', 'Hoạt hình'][i % 4],
      status: i < 5 ? 'SHOWING' : 'COMING_SOON'
    }));
  }

  // Mock data for Quick Booking Bar
  quickBookingData = {
    cinemas: ['Cinestar Quốc Thanh', 'Cinestar Hai Bà Trưng', 'Cinestar Đà Lạt', 'Cinestar Mỹ Tho'],
    dates: ['Hôm nay', 'Ngày mai', 'Thứ 6, 05/06', 'Thứ 7, 06/06'],
    times: ['09:00', '11:30', '14:15', '19:45', '22:30']
  };

  // Mock data for Promotions (Fallback)
  promotions: Promotion[] = [
    {
      id: '1',
      title: 'C\'STUDENT - ƯU ĐÃI HỌC SINH SINH VIÊN',
      imageUrl: 'https://images.unsplash.com/photo-1596450514735-3dcba9f2e3be?w=800&q=80',
      description: 'Đồng giá 45K cho HSSV toàn quốc.',
      linkUrl: '#',
      displayOrder: 1,
      active: true,
      createdAt: ''
    },
    {
      id: '2',
      title: 'C\'TEN - NGÀY THỨ 2 VUI VẺ',
      imageUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800&q=80',
      description: 'Giảm giá cực sốc vào mỗi thứ 2 hàng tuần.',
      linkUrl: '#',
      displayOrder: 2,
      active: true,
      createdAt: ''
    },
    {
      id: '3',
      title: 'COMBO BẮP NƯỚC MỚI',
      imageUrl: 'https://images.unsplash.com/photo-1574682736166-4e5b9554a7c1?w=800&q=80',
      description: 'Thưởng thức combo bắp nước siêu khổng lồ.',
      linkUrl: '#',
      displayOrder: 3,
      active: true,
      createdAt: ''
    }
  ];

  // Mock data for Services (Fallback)
  services: ServiceItem[] = [
    {
      id: '1',
      title: 'KIDZONE',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1566579090262-51cde5ada42b?w=800&q=80',
      linkUrl: '#',
      displayOrder: 1,
      active: true,
      createdAt: ''
    },
    {
      id: '2',
      title: 'BOWLING',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1541019623868-b3d99d3e8e16?w=800&q=80',
      linkUrl: '#',
      displayOrder: 2,
      active: true,
      createdAt: ''
    },
    {
      id: '3',
      title: 'BILLIARDS',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1510522154388-720ce6603a11?w=800&q=80',
      linkUrl: '#',
      displayOrder: 3,
      active: true,
      createdAt: ''
    },
    {
      id: '4',
      title: 'FOOD & BEVERAGE',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
      linkUrl: '#',
      displayOrder: 4,
      active: true,
      createdAt: ''
    }
  ];
}
