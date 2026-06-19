import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PublicMovieService, PublicMovie } from '@core/services/public-movie.service';
import { Header } from '@layouts/header/header';

@Component({
  selector: 'app-movies',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, Header],
  templateUrl: './movies.html',
  styleUrl: './movies.scss',
})
export class Movies implements OnInit, OnDestroy {
  private movieService = inject(PublicMovieService);
  private router = inject(Router);

  allMovies: PublicMovie[] = [];
  filteredMovies: PublicMovie[] = [];
  featuredMovies: PublicMovie[] = []; // Dành cho Carousel
  
  isLoading = true;
  activeTab: 'SHOWING' | 'COMING_SOON' = 'SHOWING';
  searchQuery = '';

  // --- Logic Carousel ---
  currentIndex = 0;
  private touchStartX = 0;
  private touchEndX = 0;
  private isDragging = false;
  private autoplayInterval: any;
  private wheelDelta = 0;
  // -----------------------

  readonly demoPosterPool = [
    'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
    'https://image.tmdb.org/t/p/w500/aosm8NMQ3UyoBVpSxyimorCQykC.jpg',
    'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7Y.jpg',
    'https://image.tmdb.org/t/p/w500/gPbM0MK8CP8A174rmUwGsADNYKD.jpg',
  ];

  ngOnInit(): void {
    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.allMovies = data.filter(m => m.status !== 'STOPPED');
        this.setupCarousel();
        this.applyFilters();
        this.isLoading = false;
        this.startAutoplay();
      },
      error: () => {
        // Fallback mock data
        this.allMovies = [
          { id: '1', title: 'Lật Mặt 7', description: 'Phim tình cảm gia đình...', durationMinutes: 120, releaseDate: '2026-04-30', posterUrl: this.demoPosterPool[0], genre: 'Tâm lý', status: 'SHOWING' },
          { id: '2', title: 'Godzilla x Kong', description: 'Đại chiến siêu quái thú', durationMinutes: 115, releaseDate: '2026-03-29', posterUrl: this.demoPosterPool[1], genre: 'Hành động', status: 'SHOWING' },
          { id: '3', title: 'Dune: Hành Tinh Cát 2', description: 'Sử thi viễn tưởng', durationMinutes: 166, releaseDate: '2026-03-01', posterUrl: this.demoPosterPool[2], genre: 'Viễn tưởng', status: 'COMING_SOON' },
          { id: '4', title: 'Kung Fu Panda 4', description: 'Gấu trúc học võ', durationMinutes: 94, releaseDate: '2026-05-15', posterUrl: this.demoPosterPool[3], genre: 'Hoạt hình', status: 'COMING_SOON' },
          { id: '5', title: 'Mai', description: 'Phim tâm lý tình cảm', durationMinutes: 130, releaseDate: '2026-02-10', posterUrl: this.demoPosterPool[0], genre: 'Tình cảm', status: 'SHOWING' },
          { id: '6', title: 'Exhuma: Quật Mộ Trùng Ma', description: 'Phim kinh dị giật gân', durationMinutes: 134, releaseDate: '2026-03-15', posterUrl: this.demoPosterPool[1], genre: 'Kinh dị', status: 'SHOWING' }
        ];
        this.setupCarousel();
        this.applyFilters();
        this.isLoading = false;
        this.startAutoplay();
      }
    });
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  setupCarousel() {
    // Lấy 5 phim đầu tiên làm carousel
    this.featuredMovies = this.allMovies.slice(0, 5);
    // Tính toán index giữa
    if (this.featuredMovies.length > 0) {
      this.currentIndex = Math.floor(this.featuredMovies.length / 2);
    }
  }

  // --- Carousel Methods ---
  nextCard() {
    if (this.currentIndex < this.featuredMovies.length - 1) {
      this.currentIndex++;
    } else {
      this.currentIndex = 0; // Vòng lặp
    }
  }

  prevCard() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else {
      this.currentIndex = this.featuredMovies.length - 1; // Vòng lặp
    }
  }

  goToCard(index: number) {
    this.currentIndex = index;
  }

  onCardClick(index: number, movieId: string) {
    if (this.currentIndex === index) {
      // Click vào thẻ trung tâm -> Chuyển trang
      this.router.navigate(['/movie', movieId]);
    } else {
      // Click vào thẻ vệ tinh -> Focus thẻ đó
      this.currentIndex = index;
    }
  }

  // --- Autoplay Logic ---
  startAutoplay() {
    this.stopAutoplay(); // Đảm bảo không tạo nhiều interval
    this.autoplayInterval = setInterval(() => {
      this.nextCard();
    }, 3000); // 3 giây theo yêu cầu mới
  }

  stopAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
      this.autoplayInterval = null;
    }
  }

  // Mouse Wheel (Cuộn chuột)
  onWheel(event: WheelEvent) {
    this.wheelDelta += event.deltaY;
    
    // Ngưỡng cuộn (thay đổi tùy tốc độ)
    const threshold = 80;

    let steps = Math.trunc(this.wheelDelta / threshold);
    if (steps !== 0) {
      if (steps > 0) {
        for(let i=0; i<steps; i++) this.nextCard();
      } else {
        for(let i=0; i<Math.abs(steps); i++) this.prevCard();
      }
      this.wheelDelta -= steps * threshold;
      this.stopAutoplay();
      this.startAutoplay();
    }
  }

  // Touch Events
  onTouchStart(event: TouchEvent) {
    this.stopAutoplay();
    this.touchStartX = event.touches[0].clientX;
  }

  onTouchMove(event: TouchEvent) {
    this.touchEndX = event.touches[0].clientX;
  }

  onTouchEnd() {
    this.handleSwipe();
    this.startAutoplay();
  }

  // Mouse Events
  onMouseEnter() {
    this.stopAutoplay();
  }

  onMouseDown(event: MouseEvent) {
    this.stopAutoplay();
    this.isDragging = true;
    this.touchStartX = event.clientX;
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    this.touchEndX = event.clientX;
  }

  onMouseUp() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.handleSwipe();
    this.startAutoplay();
  }

  onMouseLeave() {
    this.startAutoplay();
    if (this.isDragging) {
      this.isDragging = false;
      this.handleSwipe();
    }
  }

  private handleSwipe() {
    const swipeThreshold = 50; // Khoảng cách tối thiểu để nhận diện vuốt
    const diff = this.touchStartX - this.touchEndX;

    // Nếu touchEndX chưa được cập nhật (chỉ click, không kéo)
    if (this.touchEndX === 0) return;

    if (diff > swipeThreshold) {
      // Vuốt sang trái -> Xem thẻ tiếp theo
      this.nextCard();
    } else if (diff < -swipeThreshold) {
      // Vuốt sang phải -> Xem thẻ trước đó
      this.prevCard();
    }

    // Reset
    this.touchStartX = 0;
    this.touchEndX = 0;
  }

  // Xác định class cho từng thẻ
  getCardClass(index: number): string {
    const diff = index - this.currentIndex;

    if (diff === 0) return 'card-center';
    if (diff === -1 || (this.currentIndex === 0 && index === this.featuredMovies.length - 1)) return 'card-left';
    if (diff === 1 || (this.currentIndex === this.featuredMovies.length - 1 && index === 0)) return 'card-right';
    
    // Các thẻ còn lại sẽ bị ẩn hoặc đẩy hẳn về phía sau
    if (diff < -1) return 'card-hidden-left';
    return 'card-hidden-right';
  }
  // -----------------------

  setTab(tab: 'SHOWING' | 'COMING_SOON') {
    this.activeTab = tab;
    this.applyFilters();
  }

  onSearch() {
    this.applyFilters();
  }

  applyFilters() {
    this.filteredMovies = this.allMovies.filter(m => {
      const matchTab = m.status === this.activeTab;
      const matchSearch = m.title.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchTab && matchSearch;
    });
  }

  getPoster(movie: PublicMovie): string {
    if (movie.posterUrl && movie.posterUrl.startsWith('http')) {
      return movie.posterUrl;
    }
    // Random fallback dựa vào độ dài tên phim để luôn ổn định
    const index = movie.title.length % this.demoPosterPool.length;
    return this.demoPosterPool[index];
  }
}
