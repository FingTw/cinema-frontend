import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicMovieService, PublicMovie } from '../../../../core/services/public-movie.service';

import { MovieCardComponent } from '../../../../shared/components/movie-card/movie-card';
import { Header } from '../../../../layout/header/header';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, MovieCardComponent, Header],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {
  private movieService = inject(PublicMovieService);

  movies: PublicMovie[] = [];
  topMovies: PublicMovie[] = []; // Giới hạn 4 phim cho Carousel
  featuredMovie: PublicMovie | null = null;
  scrollOffset = 0;

  // Poster fallback nếu không có ảnh
  readonly defaultPoster = 'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg';

  // Danh sách poster demo cho phim không có ảnh
  readonly demoPosterPool = [
    'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
    'https://image.tmdb.org/t/p/w500/aosm8NMQ3UyoBVpSxyimorCQykC.jpg',
    'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7Y.jpg',
    'https://image.tmdb.org/t/p/w500/gPbM0MK8CP8A174rmUwGsADNYKD.jpg',
    'https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
    'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    'https://image.tmdb.org/t/p/w500/ngl2FKBlU4fhbdsrtdom9LVLBXw.jpg',
  ];

  ngOnInit(): void {
    this.movieService.getMovies().subscribe({
      next: (movies) => {
        this.movies = movies;
        this.topMovies = movies.slice(0, 4); // Chỉ lấy 4 phim đầu cho Carousel
        // Chọn phim đầu tiên có status SHOWING làm featured
        this.featuredMovie = movies.find(m => m.status === 'SHOWING') || movies[0] || null;
      },
      error: () => {
        // Nếu API lỗi → dùng data demo
        this.movies = this.generateDemoMovies();
        this.topMovies = this.movies.slice(0, 4);
        this.featuredMovie = this.movies[0];
      }
    });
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
}
