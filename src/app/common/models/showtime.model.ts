export interface ShowtimeDTO {
  id?: string;
  movieId: string;
  movieTitle?: string;
  movieDuration?: number;
  roomId: string;
  roomName?: string;
  startTime: string; // ISO datetime
  endTime?: string;
  status?: string;
  price: number;
  priceVip: number;
  priceCouple: number;
}

export interface ShowtimeRequest {
  movieId: string;
  roomId: string;
  startTime: string; // ISO datetime
  price: number;
  priceVip: number;
  priceCouple: number;
}
