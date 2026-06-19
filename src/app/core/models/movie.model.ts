export interface Genre {
  id?: string;
  name: string;
  code?: string;
}

export interface Movie {
  id?: string;
  title: string;
  description: string;
  durationMinutes: number;
  releaseDate: string; // ISO format date 'YYYY-MM-DD'
  posterUrl: string;
  genre?: string; // Tạm giữ để tương thích ngược nếu cần
  genreIds?: string[];
  genres?: Genre[];
  status: 'COMING_SOON' | 'SHOWING' | 'STOPPED';
}
