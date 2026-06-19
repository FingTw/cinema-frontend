export interface Room {
  id?: string;
  name: string;
  status: string;
  gridRows?: number;
  gridCols?: number;
  totalSeats?: number;
  cinemaId: string;
  cinemaName?: string;
  cinemaComplexName?: string;
}

export interface CinemaComplex {
  id?: string;
  name: string;
  description?: string;
}

export interface Cinema {
  id?: string;
  name: string;
  address: string;
  complexId: string;
  complexName?: string;
}

export interface Seat {
  id?: string;
  roomId: string;
  rowLabel: string;
  colNumber: number;
  type: 'STANDARD' | 'VIP' | 'COUPLE';
  status: 'ACTIVE' | 'BROKEN';
}
