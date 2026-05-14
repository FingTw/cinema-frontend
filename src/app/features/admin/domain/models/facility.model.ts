export interface Room {
  id?: string;
  name: string;
  status: string;
  gridRows?: number;
  gridCols?: number;
  totalSeats?: number;
}

export interface Seat {
  id?: string;
  roomId: string;
  rowLabel: string;
  colNumber: number;
  type: 'STANDARD' | 'VIP' | 'COUPLE';
  status: 'ACTIVE' | 'BROKEN';
}
