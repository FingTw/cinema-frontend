import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PublicMovie } from '../../../core/services/public-movie.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.css'
})
export class MovieCardComponent {
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);

  @Input({ required: true }) movie!: PublicMovie;
  @Input() index: number = 0;

  isTrailerOpen = false;
  // Cố định link youtube demo
  trailerUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.youtube.com/embed/aBlsrtxuwss');

  // Poster fallback
  readonly demoPosterPool = [
    'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
    'https://image.tmdb.org/t/p/w500/aosm8NMQ3UyoBVpSxyimorCQykC.jpg',
    'https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7Y.jpg',
    'https://image.tmdb.org/t/p/w500/gPbM0MK8CP8A174rmUwGsADNYKD.jpg',
    'https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
    'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
    'https://image.tmdb.org/t/p/w500/ngl2FKBlU4fhbdsrtdom9LVLBXw.jpg',
  ];

  getPoster(): string {
    if (this.movie.posterUrl && this.movie.posterUrl.startsWith('http')) {
      return this.movie.posterUrl;
    }
    return this.demoPosterPool[this.index % this.demoPosterPool.length];
  }

  openTrailer() {
    this.isTrailerOpen = true;
  }

  closeTrailer(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.isTrailerOpen = false;
  }

  goToDetail() {
    this.router.navigate(['/movie', this.movie.id]);
  }
}
