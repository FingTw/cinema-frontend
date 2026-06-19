import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicMovie } from '@core/services/public-movie.service';
import { MovieCardComponent } from '@components/movie-card/movie-card';

@Component({
  selector: 'app-movie-grid',
  standalone: true,
  imports: [CommonModule, MovieCardComponent],
  templateUrl: './movie-grid.html',
  styleUrl: './movie-grid.scss',
})
export class MovieGridComponent {
  @Input({ required: true }) title!: string;
  @Input() accentClass: string = 'border-[#ff003c]'; // default accent border
  @Input({ required: true }) movies: PublicMovie[] = [];
}
