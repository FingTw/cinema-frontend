import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FacilityService } from '@core/services/facility.service';
import { Room, Seat, Cinema, CinemaComplex } from '@core/models/facility.model';

type CellType = 'STANDARD' | 'VIP' | 'COUPLE' | 'COUPLE_RIGHT' | 'EMPTY';
type ToolType = 'STANDARD' | 'VIP' | 'COUPLE' | 'ERASER';

interface BuilderCell {
  row: number;
  col: number;
  type: CellType;
}

/** Một item trong hàng render (view mode) */
interface ViewItem {
  seat: Seat | null;
  isEmpty: boolean;
  isCouple: boolean;    // ghế đôi → span 2 cột
  skip: boolean;        // nửa phải của ghế đôi → ẩn
}

interface CinemaNode {
  id: string;
  name: string;
  rooms: Room[];
}

interface ComplexNode {
  id: string;
  name: string;
  cinemas: CinemaNode[];
}

@Component({
  selector: 'app-facility-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './facility-management.html',
  styleUrl: './facility-management.scss'
})
export class FacilityManagementComponent implements OnInit {
  private facilityService = inject(FacilityService);

  rooms: Room[] = [];
  cinemasList: Cinema[] = [];
  complexesList: CinemaComplex[] = [];
  groupedComplexes: ComplexNode[] = [];
  selectedRoom: Room | null = null;
  viewRows: ViewItem[][] = [];

  loading = false;
  error = '';

  // Picker
  pickerMaxRows = 15;
  pickerMaxCols = 20;
  pickerHoverRow = 0;
  pickerHoverCol = 0;
  showPicker = false;

  // Builder
  showBuilder = false;
  builderName = '';
  builderCinemaId = '';
  builderRows = 0;
  builderCols = 0;
  builderMatrix: BuilderCell[][] = [];
  activeTool: ToolType = 'STANDARD';
  isDragging = false;

  ngOnInit(): void { 
    this.loadRooms(); 
    this.loadCinemasList();
    this.loadComplexesList();
  }

  loadComplexesList(): void {
    this.facilityService.getAdminComplexes().subscribe({
      next: (data) => { this.complexesList = data; this.groupRoomsData(); },
      error: () => console.error('Không thể tải danh sách cụm rạp')
    });
  }

  loadCinemasList(): void {
    this.facilityService.getAdminCinemas().subscribe({
      next: (data) => { this.cinemasList = data; this.groupRoomsData(); },
      error: () => console.error('Không thể tải danh sách rạp chiếu phim')
    });
  }

  // ========== ROOMS ==========
  loadRooms(): void {
    this.loading = true;
    this.facilityService.getRooms().subscribe({
      next: (d) => { this.rooms = d; this.loading = false; this.groupRoomsData(); },
      error: () => { this.error = 'Lỗi tải phòng'; this.loading = false; }
    });
  }

  groupRoomsData(): void {
    const complexMap = new Map<string, ComplexNode>();

    // Khởi tạo map cụm rạp từ complexesList
    for (const c of this.complexesList) {
      complexMap.set(c.id!, {
        id: c.id!,
        name: c.name,
        cinemas: []
      });
    }

    // Node cụm rạp dự phòng cho các rạp không có cụm
    const defaultComplexId = 'unassigned-complex';
    complexMap.set(defaultComplexId, {
      id: defaultComplexId,
      name: 'Hệ thống rạp khác',
      cinemas: []
    });

    const cinemaMap = new Map<string, CinemaNode>();
    for (const cin of this.cinemasList) {
      const complexId = cin.complexId || defaultComplexId;
      const cinemaNode = {
        id: cin.id!,
        name: cin.name,
        rooms: []
      };
      cinemaMap.set(cin.id!, cinemaNode);

      const compNode = complexMap.get(complexId) || complexMap.get(defaultComplexId);
      if (compNode) {
        compNode.cinemas.push(cinemaNode);
      }
    }

    // Node rạp dự phòng cho phòng không gán rạp
    const defaultCinemaId = 'unassigned-cinema';
    const defaultCinemaNode = {
      id: defaultCinemaId,
      name: 'Phòng chưa gán rạp',
      rooms: []
    };
    cinemaMap.set(defaultCinemaId, defaultCinemaNode);
    complexMap.get(defaultComplexId)!.cinemas.push(defaultCinemaNode);

    // Gom nhóm phòng chiếu vào rạp
    for (const room of this.rooms) {
      const cinemaId = room.cinemaId || defaultCinemaId;
      const cinNode = cinemaMap.get(cinemaId) || defaultCinemaNode;
      cinNode.rooms.push(room);
    }

    // Chuyển đổi sang list và loại bỏ các nhóm rạp / cụm rạp rỗng để tránh rối giao diện
    this.groupedComplexes = Array.from(complexMap.values())
      .map(comp => ({
        ...comp,
        cinemas: comp.cinemas.filter(cin => cin.rooms.length > 0)
      }))
      .filter(comp => comp.cinemas.length > 0);
  }

  selectRoom(room: Room): void {
    this.selectedRoom = room;
    this.showBuilder = false;
    this.showPicker = false;
    console.log('[Facility] Chon phong:', room.name, 'gridRows:', room.gridRows, 'gridCols:', room.gridCols);
    this.facilityService.getSeatsByRoom(room.id!).subscribe({
      next: (seats) => {
        console.log('[Facility] Nhan duoc', seats.length, 'ghe tu API. Sample:', seats.slice(0, 3));
        this.buildViewRows(seats, room.gridRows || 10, room.gridCols || 15);
        console.log('[Facility] viewRows da tao:', this.viewRows.length, 'hang');
      },
      error: (err) => {
        console.error('[Facility] Loi tai ghe:', err);
        // Vẫn render grid trống để user thấy
        this.buildViewRows([], room.gridRows || 10, room.gridCols || 15);
      }
    });
  }

  /**
   * Xây dựng viewRows từ danh sách seat.
   * Ghế COUPLE tại cột N → render span 2 cột, cột N+1 skip.
   */
  buildViewRows(seats: Seat[], totalRows: number, totalCols: number): void {
    // Bước 1: Tạo ma trận seat
    const matrix: (Seat | null)[][] = Array(totalRows).fill(null).map(() => Array(totalCols).fill(null));
    for (const s of seats) {
      const r = s.rowLabel.charCodeAt(0) - 65;
      const c = s.colNumber - 1;
      if (r >= 0 && r < totalRows && c >= 0 && c < totalCols) matrix[r][c] = s;
    }

    // Bước 2: Tạo ViewItem rows
    this.viewRows = [];
    for (let r = 0; r < totalRows; r++) {
      const row: ViewItem[] = [];
      for (let c = 0; c < totalCols; c++) {
        const seat = matrix[r][c];
        if (!seat) {
          row.push({ seat: null, isEmpty: true, isCouple: false, skip: false });
        } else if (seat.type === 'COUPLE') {
          // Ghế đôi: span 2 cột, đánh dấu cột kế tiếp là skip
          row.push({ seat, isEmpty: false, isCouple: true, skip: false });
          // Cột kế tiếp → skip
          if (c + 1 < totalCols) {
            c++; // nhảy qua cột tiếp
            row.push({ seat: null, isEmpty: false, isCouple: false, skip: true });
          }
        } else {
          row.push({ seat, isEmpty: false, isCouple: false, skip: false });
        }
      }
      this.viewRows.push(row);
    }
  }

  deleteRoom(id: string, ev: Event): void {
    ev.stopPropagation();
    if (!confirm('Xóa phòng chiếu và toàn bộ ghế?')) return;
    this.facilityService.deleteRoom(id).subscribe({
      next: () => {
        if (this.selectedRoom?.id === id) { this.selectedRoom = null; this.viewRows = []; }
        this.loadRooms();
      }
    });
  }

  toggleSeatType(seat: Seat): void {
    if (!seat) return;
    let next = 'STANDARD';
    if (seat.type === 'STANDARD') next = 'VIP';
    else if (seat.type === 'VIP') next = 'COUPLE';
    this.facilityService.updateSeat(seat.id!, next, seat.status).subscribe({
      next: (u) => { seat.type = u.type as any; }
    });
  }

  toggleSeatStatus(seat: Seat, ev: Event): void {
    ev.preventDefault();
    if (!seat) return;
    const next = seat.status === 'ACTIVE' ? 'BROKEN' : 'ACTIVE';
    this.facilityService.updateSeat(seat.id!, seat.type, next).subscribe({
      next: (u) => { seat.status = u.status as any; }
    });
  }

  // ========== PICKER ==========
  openPicker(): void { this.showPicker = true; this.showBuilder = false; this.selectedRoom = null; this.pickerHoverRow = 0; this.pickerHoverCol = 0; }
  onPickerHover(r: number, c: number): void { this.pickerHoverRow = r; this.pickerHoverCol = c; }
  onPickerClick(r: number, c: number): void {
    this.builderRows = r + 1; this.builderCols = c + 1;
    this.showPicker = false; this.showBuilder = true;
    this.builderName = ''; this.builderCinemaId = ''; this.activeTool = 'STANDARD';
    this.generateGrid();
  }
  pickerRowsArr(): number[] { return Array.from({ length: this.pickerMaxRows }, (_, i) => i); }
  pickerColsArr(): number[] { return Array.from({ length: this.pickerMaxCols }, (_, i) => i); }

  // ========== BUILDER ==========
  generateGrid(): void {
    this.builderMatrix = [];
    for (let r = 0; r < this.builderRows; r++) {
      const row: BuilderCell[] = [];
      for (let c = 0; c < this.builderCols; c++) row.push({ row: r, col: c, type: 'EMPTY' });
      this.builderMatrix.push(row);
    }
  }

  selectTool(tool: ToolType): void { this.activeTool = tool; }

  onCellMouseDown(cell: BuilderCell, ev: MouseEvent): void {
    ev.preventDefault();
    this.isDragging = true;
    this.paintCell(cell);
  }
  onCellMouseEnter(cell: BuilderCell): void { if (this.isDragging) this.paintCell(cell); }
  onMouseUp(): void { this.isDragging = false; }

  private paintCell(cell: BuilderCell): void {
    const row = this.builderMatrix[cell.row];

    if (this.activeTool === 'ERASER') {
      if (cell.type === 'COUPLE' && cell.col + 1 < this.builderCols) row[cell.col + 1].type = 'EMPTY';
      if (cell.type === 'COUPLE_RIGHT' && cell.col - 1 >= 0) row[cell.col - 1].type = 'EMPTY';
      cell.type = 'EMPTY';
      return;
    }

    if (this.activeTool === 'COUPLE') {
      if (cell.col + 1 >= this.builderCols) return;
      this.clearCoupleAt(cell.row, cell.col);
      this.clearCoupleAt(cell.row, cell.col + 1);
      cell.type = 'COUPLE';
      row[cell.col + 1].type = 'COUPLE_RIGHT';
      return;
    }

    // STANDARD / VIP
    this.clearCoupleAt(cell.row, cell.col);
    cell.type = this.activeTool;
  }

  private clearCoupleAt(r: number, c: number): void {
    const row = this.builderMatrix[r];
    if (row[c].type === 'COUPLE' && c + 1 < this.builderCols) row[c + 1].type = 'EMPTY';
    if (row[c].type === 'COUPLE_RIGHT' && c - 1 >= 0) row[c - 1].type = 'EMPTY';
  }

  getCellLabel(cell: BuilderCell): string {
    if (cell.type === 'COUPLE_RIGHT') return '';
    const ch = String.fromCharCode(65 + cell.row);
    if (cell.type === 'COUPLE') return ch + (cell.col + 1) + '-' + (cell.col + 2);
    return ch + (cell.col + 1);
  }

  /**
   * LƯU SƠ ĐỒ:
   * - STANDARD/VIP → 1 record
   * - COUPLE → 1 record duy nhất (chiếm colNumber và colNumber+1)
   * - COUPLE_RIGHT → KHÔNG lưu (đã gộp vào COUPLE)
   * - EMPTY → KHÔNG lưu (đường đi)
   */
  saveRoom(): void {
    if (!this.builderName.trim()) { alert('Nhập tên phòng!'); return; }
    if (!this.builderCinemaId) { alert('Vui lòng chọn Rạp chiếu phim!'); return; }

    const seats: Seat[] = [];
    for (const row of this.builderMatrix) {
      for (const cell of row) {
        if (cell.type === 'EMPTY' || cell.type === 'COUPLE_RIGHT') continue;
        seats.push({
          roomId: '',
          rowLabel: String.fromCharCode(65 + cell.row),
          colNumber: cell.col + 1,
          type: cell.type, // STANDARD | VIP | COUPLE
          status: 'ACTIVE'
        });
      }
    }
    if (seats.length === 0) { alert('Vẽ ít nhất 1 ghế!'); return; }

    this.facilityService.createRoom(this.builderName, this.builderRows, this.builderCols, seats, this.builderCinemaId).subscribe({
      next: (newRoom) => { this.showBuilder = false; this.loadRooms(); this.selectRoom(newRoom); },
      error: () => alert('Lỗi lưu phòng!')
    });
  }

  getRowLabel(i: number): string { return String.fromCharCode(65 + i); }

  getViewSeatLabel(item: ViewItem): string {
    if (!item.seat) return '';
    const s = item.seat;
    if (item.isCouple) return s.rowLabel + s.colNumber + '-' + (s.colNumber + 1);
    return s.rowLabel + s.colNumber;
  }

  getSeatClasses(type: string, status: string, isCouple: boolean): string {
    const size = this.getSeatSizeName();
    let cls = 'rounded-lg flex items-center justify-center font-bold transition-all shadow-sm hover:shadow-md hover:scale-105 cursor-pointer select-none ';
    
    // Kích cỡ ghế linh hoạt dùng pixel chính xác để sơ đồ không bao giờ bị co rúm về 0px
    if (size === 'XLARGE') {
      cls += isCouple ? 'w-[204px] h-[96px] text-base ' : 'w-[96px] h-[96px] text-base ';
    } else if (size === 'LARGE') {
      cls += isCouple ? 'w-[168px] h-[80px] text-sm ' : 'w-[80px] h-[80px] text-sm ';
    } else if (size === 'MEDIUM') {
      cls += isCouple ? 'w-[136px] h-[64px] text-xs ' : 'w-[64px] h-[64px] text-xs ';
    } else if (size === 'SMALL') {
      cls += isCouple ? 'w-[104px] h-[48px] text-[10px] ' : 'w-[48px] h-[48px] text-[10px] ';
    } else { // XSMALL
      cls += isCouple ? 'w-[84px] h-[40px] text-[9px] ' : 'w-[40px] h-[40px] text-[9px] ';
    }

    // Trạng thái và phân loại màu sắc hiển thị
    if (status === 'BROKEN') {
      cls += 'bg-slate-300 text-slate-500 border border-slate-400 opacity-60 line-through';
    } else if (type === 'STANDARD') {
      cls += 'bg-blue-600 text-white border border-blue-700 hover:bg-blue-500 shadow-md shadow-blue-500/20';
    } else if (type === 'VIP') {
      cls += 'bg-rose-600 text-white border border-rose-700 hover:bg-rose-500 shadow-md shadow-rose-500/20';
    } else if (type === 'COUPLE') {
      cls += 'bg-purple-600 text-white border border-purple-700 hover:bg-purple-500 shadow-md shadow-purple-500/20';
    } else if (type === 'EMPTY') {
      cls += 'bg-white text-slate-300 border border-dashed border-slate-200 cursor-crosshair hover:bg-slate-50 hover:text-slate-450 hover:border-slate-300';
    }
    
    return cls;
  }

  getSeatSizeName(): 'XSMALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'XLARGE' {
    const cols = this.showBuilder ? this.builderCols : (this.selectedRoom?.gridCols || 10);
    if (cols <= 6) return 'XLARGE';
    if (cols <= 10) return 'LARGE';
    if (cols <= 14) return 'MEDIUM';
    if (cols <= 18) return 'SMALL';
    return 'XSMALL';
  }

  getGapClass(): string {
    const size = this.getSeatSizeName();
    if (size === 'XLARGE') return 'gap-3';
    if (size === 'XSMALL') return 'gap-1';
    return 'gap-2';
  }
}

