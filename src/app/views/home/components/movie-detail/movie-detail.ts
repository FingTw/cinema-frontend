import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PublicMovieService, PublicMovie } from '@core/services/public-movie.service';
import { PublicShowtimeService, ShowtimeDTO } from '@core/services/public-showtime.service';
import { Header } from '@layouts/header/header';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, Header],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.scss'
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private movieService = inject(PublicMovieService);
  private showtimeService = inject(PublicShowtimeService);
  private sanitizer = inject(DomSanitizer);

  movie: PublicMovie | null = null;
  showtimes: ShowtimeDTO[] = [];
  isLoading = true;

  // Demo trailer - auto play, mute, loop
  trailerUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    'https://www.youtube.com/embed/aBlsrtxuwss?autoplay=1&mute=1&loop=1&playlist=aBlsrtxuwss&controls=0&showinfo=0&rel=0&modestbranding=1'
  );

  // Poster fallback
  readonly demoPosterPool = [
    'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
    'https://image.tmdb.org/t/p/w500/aosm8NMQ3UyoBVpSxyimorCQykC.jpg',
    'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7Y.jpg',
    'https://image.tmdb.org/t/p/w500/gPbM0MK8CP8A174rmUwGsADNYKD.jpg',
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.movieService.getMovieById(id).subscribe({
        next: (movie) => {
          this.movie = movie;
          this.loadShowtimes(id);
          this.isLoading = false;
        },
        error: () => {
          // Fallback demo
          this.movie = {
            id: 'demo-1',
            title: 'Buôn Thần Bán Thánh',
            description: 'Vì muốn cứu cha, chàng trai Ake buộc phải bán đi bộ sưu tập bùa bồi ca gia đình. Nhưng thật bất ngờ, trang bỏ lại có một bảu vật liên quan đến và thần trang đầm mầu xa xon vea một trịu trầm khết thèm dăm tóe.',
            durationMinutes: 120,
            releaseDate: '2026-05-01',
            posterUrl: this.demoPosterPool[0],
            genre: 'Hài / Kinh dị',
            status: 'SHOWING'
          };
          this.loadShowtimes(id);
          this.isLoading = false;
        }
      });
    }
  }

  loadShowtimes(movieId: string) {
    this.showtimeService.getShowtimesByMovie(movieId).subscribe({
      next: (data) => {
        // Chỉ hiện các suất chưa chiếu (hoặc đang chiếu)
        this.showtimes = data.filter(st => st.status !== 'CANCELLED');
      },
      error: (err) => console.error('Loi tai lich chieu:', err)
    });
  }

  selectShowtime(showtimeId: string) {
    this.router.navigate(['/booking/seats', showtimeId]);
  }

  getPoster(): string {
    if (this.movie?.posterUrl && this.movie.posterUrl.startsWith('http')) {
      return this.movie.posterUrl;
    }
    return this.demoPosterPool[0];
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'SHOWING': return 'Đang chiếu';
      case 'COMING_SOON': return 'Sắp chiếu';
      case 'STOPPED': return 'Ngừng chiếu';
      default: return status;
    }
  }

  scrollToShowtimes(): void {
    const el = document.getElementById('showtimes-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      alert('Hiện chưa có lịch chiếu cho phim này!');
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}
