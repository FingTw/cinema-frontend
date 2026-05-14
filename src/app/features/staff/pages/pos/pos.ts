import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { PublicMovieService, PublicMovie } from '../../../../core/services/public-movie.service';
import { PublicShowtimeService, ShowtimeDTO } from '../../../../core/services/public-showtime.service';
import { BookingService, SeatStatus } from '../../../../core/services/booking.service';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  template: `
    <div class="pos-wrapper">
      <div class="pos-sidebar">
        <div class="section-title">1. CHỌN PHIM</div>
        <div class="movie-list">
          @for (movie of movies(); track movie.id) {
            <div class="movie-card" [class.selected]="selectedMovieId() === movie.id" (click)="selectMovie(movie.id)">
              <div class="movie-thumb">
                <img [src]="movie.posterUrl || 'assets/placeholder-movie.jpg'" [alt]="movie.title">
              </div>
              <div class="movie-info">
                <div class="movie-title">{{ movie.title }}</div>
                <div class="movie-meta">{{ movie.durationMinutes }} phút | {{ movie.genre }}</div>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="pos-main">
        <div class="top-row">
          <div class="section-title">2. SUẤT CHIẾU</div>
          <div class="showtime-grid">
            @if (selectedMovieId()) {
              @if (showtimes().length > 0) {
                @for (st of showtimes(); track st.id) {
                  <button class="showtime-btn" [class.selected]="selectedShowtimeId() === st.id" (click)="selectShowtime(st.id)">
                    <span class="time">{{ st.startTime | date:'HH:mm' }}</span>
                    <span class="room">{{ st.roomName }}</span>
                  </button>
                }
              } @else {
                <div class="empty-state">Không có suất chiếu nào cho phim này hôm nay.</div>
              }
            } @else {
              <div class="empty-state">Vui lòng chọn phim trước.</div>
            }
          </div>
        </div>

        <div class="bottom-row">
          <div class="section-title">3. CHỌN GHẾ</div>
          <div class="seat-map-container">
            @if (selectedShowtimeId()) {
              @if (loadingSeats()) {
                <div class="loader">Đang tải sơ đồ ghế...</div>
              } @else {
                <div class="screen">MÀN HÌNH</div>
                <div class="seats-grid">
                  @for (row of seatRows(); track row) {
                    <div class="seat-row">
                      <div class="row-label">{{ row }}</div>
                      <div class="row-seats">
                        @for (seat of seatsByRow().get(row); track seat.seatId) {
                          <div class="seat" 
                               [class.selected]="isSelected(seat.seatId)"
                               [class.sold]="seat.status === 'SOLD'"
                               [class.vip]="seat.type === 'VIP'"
                               [class.couple]="seat.type === 'COUPLE'"
                               (click)="toggleSeat(seat)">
                            {{ seat.colNumber }}
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
                <div class="seat-legend">
                  <div class="legend-item"><span class="box"></span> Thường</div>
                  <div class="legend-item"><span class="box vip"></span> VIP</div>
                  <div class="legend-item"><span class="box couple"></span> Đôi</div>
                  <div class="legend-item"><span class="box selected"></span> Đang chọn</div>
                  <div class="legend-item"><span class="box sold"></span> Đã bán</div>
                </div>
              }
            } @else {
              <div class="empty-state">Vui lòng chọn suất chiếu.</div>
            }
          </div>
        </div>
      </div>

      <div class="pos-summary">
        <div class="section-title">ĐƠN HÀNG</div>
        <div class="summary-content">
          @if (selectedShowtimeId() && selectedSeats().length > 0) {
            <div class="summary-item">
              <span class="label">Phim:</span>
              <span class="value">{{ currentMovie()?.title }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Suất:</span>
              <span class="value">{{ currentShowtime()?.startTime | date:'HH:mm' }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Ghế:</span>
              <span class="value">{{ selectedSeatsLabel() }}</span>
            </div>
            <div class="total-row">
              <span>TỔNG TIỀN</span>
              <span class="total-price">{{ totalPrice() | currency:'VND':'symbol':'1.0-0' }}</span>
            </div>
            <button class="pay-btn" (click)="processPayment()" [disabled]="processing()">
              {{ processing() ? 'ĐANG XỬ LÝ...' : 'THANH TOÁN TIỀN MẶT' }}
            </button>
          } @else {
            <div class="empty-cart">
              <i class="cart-icon">🛒</i>
              <p>Chưa có ghế được chọn</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pos-wrapper {
      display: grid;
      grid-template-columns: 300px 1fr 300px;
      height: calc(100vh - 130px);
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }

    .section-title {
      background: #f8f9fa;
      padding: 12px 15px;
      font-weight: 700;
      font-size: 0.85rem;
      color: #0984e3;
      border-bottom: 1px solid #eee;
    }

    /* Sidebar - Movie List */
    .pos-sidebar {
      border-right: 1px solid #eee;
      display: flex;
      flex-direction: column;
    }
    .movie-list {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
    }
    .movie-card {
      display: flex;
      gap: 12px;
      padding: 10px;
      border-radius: 8px;
      cursor: pointer;
      margin-bottom: 8px;
      transition: all 0.2s;
      border: 1px solid transparent;
    }
    .movie-card:hover { background: #f1f2f6; }
    .movie-card.selected {
      background: #e3f2fd;
      border-color: #0984e3;
    }
    .movie-thumb {
      width: 60px;
      height: 80px;
      border-radius: 4px;
      overflow: hidden;
    }
    .movie-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .movie-title { font-weight: 600; font-size: 0.9rem; margin-bottom: 4px; }
    .movie-meta { font-size: 0.75rem; color: #636e72; }

    /* Main Area */
    .pos-main {
      display: flex;
      flex-direction: column;
      background: #fff;
    }
    .top-row {
      height: 180px;
      border-bottom: 1px solid #eee;
      overflow-y: auto;
    }
    .showtime-grid {
      padding: 15px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
      gap: 10px;
    }
    .showtime-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px;
      border: 1px solid #dfe6e9;
      border-radius: 6px;
      background: white;
      cursor: pointer;
      transition: all 0.2s;
    }
    .showtime-btn:hover { border-color: #0984e3; background: #f8f9fa; }
    .showtime-btn.selected { background: #0984e3; color: white; border-color: #0984e3; }
    .showtime-btn .time { font-weight: 700; font-size: 1rem; }
    .showtime-btn .room { font-size: 0.7rem; opacity: 0.8; }

    .bottom-row {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #fdfdfd;
    }
    .seat-map-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px;
      overflow: auto;
    }

    /* Screen and Seats */
    .screen {
      width: 80%;
      height: 30px;
      background: #dfe6e9;
      margin-bottom: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.75rem;
      color: #636e72;
      border-radius: 0 0 50px 50px;
    }
    .seats-grid { display: flex; flex-direction: column; gap: 8px; }
    .seat-row { display: flex; align-items: center; gap: 15px; }
    .row-label { width: 20px; font-weight: 700; color: #b2bec3; font-size: 0.8rem; }
    .row-seats { display: flex; gap: 6px; }
    .seat {
      width: 32px;
      height: 32px;
      background: #fff;
      border: 1px solid #dfe6e9;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .seat:hover:not(.sold) { border-color: #0984e3; background: #e3f2fd; }
    .seat.selected { background: #0984e3 !important; color: white !important; border-color: #0984e3 !important; }
    .seat.sold { background: #dfe6e9; color: #b2bec3; cursor: not-allowed; }
    .seat.vip { border-color: #fdcb6e; background: #fff9eb; }
    .seat.couple { border-color: #ff7675; width: 70px; background: #fff5f5; }

    .seat-legend {
      display: flex;
      gap: 15px;
      margin-top: 40px;
      font-size: 0.75rem;
    }
    .legend-item { display: flex; align-items: center; gap: 5px; }
    .legend-item .box { width: 14px; height: 14px; border: 1px solid #dfe6e9; border-radius: 2px; }
    .legend-item .box.vip { border-color: #fdcb6e; background: #fff9eb; }
    .legend-item .box.couple { border-color: #ff7675; background: #fff5f5; }
    .legend-item .box.selected { background: #0984e3; border-color: #0984e3; }
    .legend-item .box.sold { background: #dfe6e9; }

    /* Summary Panel */
    .pos-summary {
      border-left: 1px solid #eee;
      display: flex;
      flex-direction: column;
    }
    .summary-content { padding: 20px; flex: 1; display: flex; flex-direction: column; }
    .summary-item { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 0.9rem; }
    .summary-item .label { color: #636e72; }
    .summary-item .value { font-weight: 600; text-align: right; }
    .total-row {
      margin-top: auto;
      padding-top: 20px;
      border-top: 2px dashed #eee;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
    }
    .total-row span:first-child { font-size: 0.8rem; font-weight: 700; color: #636e72; }
    .total-price { font-size: 1.8rem; font-weight: 800; color: #0984e3; }
    .pay-btn {
      width: 100%;
      margin-top: 20px;
      padding: 18px;
      background: #27ae60;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 800;
      font-size: 1rem;
      cursor: pointer;
      transition: transform 0.2s, background 0.2s;
    }
    .pay-btn:hover { background: #219150; transform: translateY(-2px); }
    .pay-btn:disabled { background: #bdc3c7; cursor: not-allowed; transform: none; }

    .empty-cart {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #b2bec3;
    }
    .cart-icon { font-size: 3rem; margin-bottom: 10px; opacity: 0.2; }
    .empty-state { padding: 30px; text-align: center; color: #b2bec3; font-style: italic; font-size: 0.85rem; }
    .loader { color: #0984e3; font-weight: 600; }
  `]
})
export class PosComponent implements OnInit {
  private movieService = inject(PublicMovieService);
  private showtimeService = inject(PublicShowtimeService);
  private bookingService = inject(BookingService);

  movies = signal<PublicMovie[]>([]);
  showtimes = signal<ShowtimeDTO[]>([]);
  seats = signal<SeatStatus[]>([]);
  
  selectedMovieId = signal<string | null>(null);
  selectedShowtimeId = signal<string | null>(null);
  selectedSeatIds = signal<Set<string>>(new Set());
  
  loadingSeats = signal(false);
  processing = signal(false);

  seatRows = signal<string[]>([]);
  seatsByRow = signal<Map<string, SeatStatus[]>>(new Map());

  ngOnInit() {
    this.loadMovies();
  }

  loadMovies() {
    this.movieService.getMovies().subscribe(data => this.movies.set(data));
  }

  selectMovie(movieId: string) {
    this.selectedMovieId.set(movieId);
    this.selectedShowtimeId.set(null);
    this.selectedSeatIds.set(new Set());
    this.showtimes.set([]);
    this.seats.set([]);
    
    // Su dung API public de lay suat chieu cua phim
    this.showtimeService.getShowtimesByMovie(movieId).subscribe(data => this.showtimes.set(data));
  }

  selectShowtime(stId: string) {
    this.selectedShowtimeId.set(stId);
    this.selectedSeatIds.set(new Set());
    this.loadSeats(stId);
  }

  loadSeats(stId: string) {
    this.loadingSeats.set(true);
    this.bookingService.getSeatStatuses(stId).subscribe({
      next: (data) => {
        this.seats.set(data);
        this.processSeats(data);
        this.loadingSeats.set(false);
      },
      error: () => this.loadingSeats.set(false)
    });
  }

  processSeats(data: SeatStatus[]) {
    const rowSet = new Set<string>();
    data.forEach(s => rowSet.add(s.rowLabel));
    const sortedRows = Array.from(rowSet).sort();
    this.seatRows.set(sortedRows);

    const map = new Map<string, SeatStatus[]>();
    sortedRows.forEach(row => {
      map.set(row, data.filter(s => s.rowLabel === row).sort((a,b) => a.colNumber - b.colNumber));
    });
    this.seatsByRow.set(map);
  }

  toggleSeat(seat: SeatStatus) {
    if (seat.status !== 'AVAILABLE') return;
    
    const current = new Set(this.selectedSeatIds());
    if (current.has(seat.seatId)) {
      current.delete(seat.seatId);
    } else {
      current.add(seat.seatId);
    }
    this.selectedSeatIds.set(current);
  }

  isSelected(id: string) { return this.selectedSeatIds().has(id); }

  totalPrice() {
    let total = 0;
    this.seats().forEach(s => {
      if (this.isSelected(s.seatId)) total += s.price;
    });
    return total;
  }

  selectedSeatsLabel() {
    return this.seats()
      .filter(s => this.isSelected(s.seatId))
      .map(s => `${s.rowLabel}${s.colNumber}`)
      .join(', ');
  }

  currentMovie() { return this.movies().find(m => m.id === this.selectedMovieId()); }
  currentShowtime() { return this.showtimes().find(s => s.id === this.selectedShowtimeId()); }

  selectedSeats() { return Array.from(this.selectedSeatIds()); }

  processPayment() {
    if (this.selectedSeats().length === 0) return;
    
    if (!confirm(`Xác nhận thanh toán ${this.totalPrice().toLocaleString()}đ cho ${this.selectedSeats().length} ghế?`)) {
      return;
    }

    this.processing.set(true);
    const request = {
      showtimeId: this.selectedShowtimeId()!,
      seatIds: this.selectedSeats()
    };

    this.bookingService.createDirectBooking(request).subscribe({
      next: (res) => {
        alert('Thanh toán thành công! Mã đơn: ' + res.id);
        this.processing.set(false);
        this.selectedSeatIds.set(new Set());
        this.loadSeats(this.selectedShowtimeId()!); // Refresh seats
      },
      error: (err) => {
        alert('Lỗi: ' + (err.error?.message || 'Không thể xử lý thanh toán'));
        this.processing.set(false);
      }
    });
  }
}
