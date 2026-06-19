import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { PublicMovieService, PublicMovie } from '@core/services/public-movie.service';
import { PublicShowtimeService, ShowtimeDTO } from '@core/services/public-showtime.service';
import { BookingService, SeatStatus } from '@core/services/booking.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule, 
    CurrencyPipe, 
    MatCardModule, 
    MatListModule, 
    MatChipsModule, 
    MatButtonModule, 
    MatDividerModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  template: `
    <div class="grid grid-cols-[300px_1fr_320px] gap-6 h-[calc(100vh-88px)] p-6 bg-gray-50/50">

      <!-- Col 1: Chọn phim -->
      <mat-card class="flex flex-col overflow-hidden shadow-sm border border-gray-100 rounded-xl">
        <mat-card-header class="pb-3 border-b border-gray-100 bg-white pt-4 px-4">
          <mat-card-title class="text-sm font-bold text-gray-700 tracking-wide uppercase flex items-center gap-2">
            <mat-icon class="text-blue-600 scale-90">movie</mat-icon> Bước 1 · Chọn phim
          </mat-card-title>
        </mat-card-header>
        <mat-card-content class="flex-1 overflow-y-auto p-0 bg-white">
          <mat-action-list class="pt-0">
            @for (movie of movies(); track movie.id) {
              <button mat-list-item 
                      [activated]="selectedMovieId() === movie.id"
                      (click)="selectMovie(movie.id)"
                      class="h-auto py-3 px-4 border-b border-gray-50 transition-colors hover:bg-gray-50/80"
                      [class.bg-blue-50]="selectedMovieId() === movie.id">
                <img matListItemAvatar [src]="movie.posterUrl || 'assets/placeholder-movie.jpg'" [alt]="movie.title" class="rounded object-cover shadow-sm w-12 h-16">
                <span matListItemTitle class="font-bold text-[15px] text-gray-800 mb-1 leading-tight">{{ movie.title }}</span>
                <span matListItemLine class="text-gray-500 text-[13px] flex items-center gap-1">
                  <mat-icon class="scale-[0.6] text-gray-400">schedule</mat-icon> {{ movie.durationMinutes }} phút 
                  <span class="mx-1 opacity-50">|</span> 
                  <span class="truncate">{{ movie.genre }}</span>
                </span>
              </button>
            }
          </mat-action-list>
        </mat-card-content>
      </mat-card>

      <!-- Col 2: Suất chiếu + Ghế -->
      <div class="flex flex-col gap-6 h-full overflow-hidden">
        
        <!-- Suất chiếu -->
        <mat-card class="shadow-sm border border-gray-100 rounded-xl shrink-0">
          <mat-card-header class="pb-3 border-b border-gray-100 bg-white pt-4 px-4">
            <mat-card-title class="text-sm font-bold text-gray-700 tracking-wide uppercase flex items-center gap-2">
              <mat-icon class="text-blue-600 scale-90">event_seat</mat-icon> Bước 2 · Suất chiếu
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="p-5 max-h-[140px] overflow-y-auto bg-white">
            @if (selectedMovieId()) {
              @if (showtimes().length > 0) {
                <mat-chip-listbox hideSingleSelectionIndicator class="gap-2">
                  @for (st of showtimes(); track st.id) {
                    <mat-chip-option 
                        [selected]="selectedShowtimeId() === st.id"
                        (selectionChange)="selectShowtime(st.id)"
                        color="primary"
                        class="font-medium shadow-sm transition-all hover:shadow px-1">
                      <span class="text-base font-bold">{{ st.startTime | date:'HH:mm' }}</span>
                      <span class="text-xs opacity-80 ml-2 font-normal border-l border-white/30 pl-2">{{ st.roomName }} @ {{ st.cinemaName || 'Default' }}</span>
                    </mat-chip-option>
                  }
                </mat-chip-listbox>
              } @else {
                <div class="flex flex-col items-center justify-center py-4 text-gray-400">
                  <mat-icon class="opacity-50 mb-2">event_busy</mat-icon>
                  <p class="text-[15px] font-medium m-0">Không có suất chiếu hôm nay</p>
                </div>
              }
            } @else {
              <div class="flex flex-col items-center justify-center py-4 text-gray-400">
                <mat-icon class="opacity-50 mb-2">touch_app</mat-icon>
                <p class="text-[15px] font-medium m-0">Vui lòng chọn phim ở cột bên trái</p>
              </div>
            }
          </mat-card-content>
        </mat-card>

        <!-- Sơ đồ ghế -->
        <mat-card class="flex flex-col flex-1 overflow-hidden shadow-sm border border-gray-100 rounded-xl">
          <mat-card-header class="pb-3 border-b border-gray-100 bg-white pt-4 px-4">
            <mat-card-title class="text-sm font-bold text-gray-700 tracking-wide uppercase flex items-center gap-2">
              <mat-icon class="text-blue-600 scale-90">weekend</mat-icon> Bước 3 · Chọn ghế
            </mat-card-title>
          </mat-card-header>
          
          <mat-card-content class="flex-1 overflow-y-auto p-6 bg-white flex flex-col items-center">
            @if (selectedShowtimeId()) {
              @if (loadingSeats()) {
                <div class="flex-1 flex items-center justify-center">
                  <mat-spinner diameter="40"></mat-spinner>
                </div>
              } @else {
                <!-- Màn hình -->
                <div class="w-[70%] h-8 bg-gradient-to-b from-gray-200 to-gray-50 rounded-b-[100px] mb-10 flex items-center justify-center shadow-inner border-t-4 border-gray-300">
                  <span class="text-xs font-bold text-gray-400 tracking-[0.3em]">MÀN HÌNH</span>
                </div>

                <!-- Grid Ghế -->
                <div class="flex flex-col gap-3 items-center bg-gray-50/30 p-8 rounded-2xl border border-gray-50">
                  @for (row of seatRows(); track row) {
                    <div class="flex items-center gap-4">
                      <span class="w-6 text-center text-sm font-bold text-gray-400">{{ row }}</span>
                      <div class="flex gap-2.5">
                        @for (seat of seatsByRow().get(row); track seat.seatId) {
                          <div [ngClass]="getSeatClasses(seat)"
                               (click)="toggleSeat(seat)">
                            {{ seat.colNumber }}
                          </div>
                        }
                      </div>
                      <span class="w-6 text-center text-sm font-bold text-gray-400">{{ row }}</span>
                    </div>
                  }
                </div>

                <!-- Chú thích -->
                <div class="flex flex-wrap justify-center gap-6 mt-12 bg-gray-50 px-6 py-3 rounded-full border border-gray-100">
                  <div class="flex items-center gap-2.5 text-[13px] font-medium text-gray-700"><div class="w-5 h-5 rounded border bg-blue-600 border-blue-700 shadow-sm"></div> Thường</div>
                  <div class="flex items-center gap-2.5 text-[13px] font-medium text-gray-700"><div class="w-5 h-5 rounded border bg-rose-600 border-rose-700 shadow-sm"></div> VIP</div>
                  <div class="flex items-center gap-2.5 text-[13px] font-medium text-gray-700"><div class="w-8 h-5 rounded border bg-purple-600 border-purple-700 shadow-sm"></div> Đôi</div>
                  <div class="flex items-center gap-2.5 text-[13px] font-medium text-gray-700"><div class="w-5 h-5 rounded border bg-emerald-500 border-emerald-600 shadow-sm ring-2 ring-emerald-200"></div> Đang chọn</div>
                  <div class="flex items-center gap-2.5 text-[13px] font-medium text-gray-700"><div class="w-5 h-5 rounded border bg-gray-200 border-gray-300 shadow-sm opacity-80"></div> Đã bán</div>
                </div>
              }
            } @else {
              <div class="flex-1 flex flex-col items-center justify-center text-gray-400">
                <mat-icon class="opacity-30 mb-4 scale-[2]">weekend</mat-icon>
                <p class="text-base font-medium m-0">Chọn suất chiếu để xem sơ đồ ghế</p>
              </div>
            }
          </mat-card-content>
        </mat-card>

      </div>

      <!-- Col 3: Đơn hàng -->
      <mat-card class="flex flex-col shadow-sm border border-gray-100 rounded-xl">
        <mat-card-header class="pb-3 border-b border-gray-100 bg-white pt-4 px-4">
          <mat-card-title class="text-sm font-bold text-gray-700 tracking-wide uppercase flex items-center gap-2">
            <mat-icon class="text-blue-600 scale-90">receipt_long</mat-icon> Đơn hàng
          </mat-card-title>
        </mat-card-header>
        
        <mat-card-content class="flex-1 p-6 flex flex-col bg-white">
          @if (selectedShowtimeId() && selectedSeats().length > 0) {
            <div class="flex flex-col gap-4 text-[15px] mb-6 bg-gray-50 rounded-xl p-5 border border-gray-100">
              <div class="flex justify-between items-start gap-4">
                <span class="text-gray-500 font-medium shrink-0">Phim</span>
                <strong class="text-right text-gray-800 leading-snug">{{ currentMovie()?.title }}</strong>
              </div>
              <div class="w-full h-px bg-gray-200/60"></div>
              <div class="flex justify-between items-center">
                <span class="text-gray-500 font-medium">Suất chiếu</span>
                <strong class="text-blue-700 text-lg">{{ currentShowtime()?.startTime | date:'HH:mm' }}</strong>
              </div>
              <div class="w-full h-px bg-gray-200/60"></div>
              <div class="flex justify-between items-center">
                <span class="text-gray-500 font-medium">Phòng chiếu</span>
                <strong class="text-gray-800">{{ currentShowtime()?.roomName }}</strong>
              </div>
              <div class="w-full h-px bg-gray-200/60"></div>
              <div class="flex justify-between items-start gap-4">
                <span class="text-gray-500 font-medium shrink-0">Ghế chọn</span>
                <strong class="text-right text-emerald-600 leading-relaxed">{{ selectedSeatsLabel() }}</strong>
              </div>
            </div>

            <div class="mt-auto pt-6 border-t border-gray-100">
              <div class="text-right mb-6">
                <div class="text-[13px] text-gray-500 font-medium uppercase tracking-wider mb-1">Tổng thanh toán</div>
                <div class="text-4xl font-black text-rose-600 tracking-tight">{{ totalPrice() | currency:'VND':'symbol':'1.0-0' }}</div>
              </div>
              
              <button mat-flat-button color="primary" class="w-full h-14 text-lg font-bold rounded-xl shadow-md transition-transform active:scale-[0.98]" 
                      (click)="processPayment()" 
                      [disabled]="processing()">
                <mat-icon *ngIf="processing()">hourglass_empty</mat-icon>
                <mat-icon *ngIf="!processing()">point_of_sale</mat-icon>
                {{ processing() ? 'Đang xử lý...' : 'THANH TOÁN' }}
              </button>
            </div>
          } @else {
            <div class="flex-1 flex flex-col items-center justify-center text-gray-400">
              <mat-icon class="opacity-30 mb-4 scale-[2]" *ngIf="!selectedShowtimeId() || selectedSeats().length === 0">shopping_cart</mat-icon>
              <p class="text-base font-medium m-0 text-center px-4 leading-relaxed">Chưa có ghế nào được chọn vào đơn hàng</p>
            </div>
          }
        </mat-card-content>
      </mat-card>

    </div>
  `
})
export class PosComponent implements OnInit {
  private movieService = inject(PublicMovieService);
  private showtimeService = inject(PublicShowtimeService);
  private bookingService = inject(BookingService);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);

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
    
    this.showtimeService.getShowtimesByMovie(movieId).subscribe(data => this.showtimes.set(data));
  }

  selectShowtime(stId: string) {
    // Check if clicked the same chip to deselect
    if (this.selectedShowtimeId() === stId) return;
    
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

  getSeatClasses(seat: SeatStatus): string {
    const isSel = this.isSelected(seat.seatId);
    const isSold = seat.status === 'SOLD';
    
    let base = 'h-10 rounded border flex items-center justify-center text-xs font-bold transition-all shadow-sm hover:shadow-md cursor-pointer shrink-0 select-none ';
    
    if (seat.type === 'COUPLE') {
      base += 'w-[84px] ';
    } else {
      base += 'w-10 ';
    }

    if (isSold) {
      return base + 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-70';
    }
    
    if (isSel) {
      return base + 'bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-400 scale-105 ring-2 ring-emerald-300 z-10';
    }

    if (seat.type === 'VIP') {
      return base + 'bg-rose-600 text-white border-rose-700 hover:bg-rose-500';
    } else if (seat.type === 'COUPLE') {
      return base + 'bg-purple-600 text-white border-purple-700 hover:bg-purple-500';
    } else {
      return base + 'bg-blue-600 text-white border-blue-700 hover:bg-blue-500';
    }
  }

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
    
    this.modal.confirm({
      nzTitle: 'Xác nhận thanh toán',
      nzContent: `Xác nhận thanh toán ${this.totalPrice().toLocaleString()}đ cho ${this.selectedSeats().length} ghế?`,
      nzOnOk: () => {
        this.processing.set(true);
        const request = {
          showtimeId: this.selectedShowtimeId()!,
          seatIds: this.selectedSeats()
        };

        this.bookingService.createDirectBooking(request).subscribe({
          next: (res) => {
            this.message.success('Thanh toán thành công! Mã đơn: ' + res.id);
            
            // In hóa đơn Jasper
            this.bookingService.printTicket(res.id).subscribe((blob) => {
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `HoaDon_${res.id}.pdf`;
              a.click();
              window.URL.revokeObjectURL(url);
              // Mở tab mới để người dùng có thể in trực tiếp
              window.open(url, '_blank');
            });

            this.processing.set(false);
            this.selectedSeatIds.set(new Set());
            this.loadSeats(this.selectedShowtimeId()!); // Refresh seats
          },
          error: (err) => {
            this.message.error('Lỗi: ' + (err.error?.message || 'Không thể xử lý thanh toán'));
            this.processing.set(false);
          }
        });
      }
    });
  }
}
