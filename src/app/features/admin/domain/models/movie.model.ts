export interface Movie {
  id?: string;
  title: string;
  description: string;
  durationMinutes: number;
  releaseDate: string; // ISO format date 'YYYY-MM-DD'
  posterUrl: string;
  genre: string;
  status: 'COMING_SOON' | 'SHOWING' | 'STOPPED';
}
