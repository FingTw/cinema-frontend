import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LogService, LogTrace, LogServiceInfo } from '@core/services/log.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-trace-log',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 max-w-[1400px] mx-auto">
      <!-- Header Card -->
      <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 class="text-xl font-bold text-slate-900">Giám Sát Log Hệ Thống</h2>
        <p class="text-xs font-medium text-slate-500 mt-1">
          Theo dõi log hoạt động của toàn hệ thống rạp phim theo thời gian thực hoặc truy vết chi tiết theo Request ID.
        </p>
      </div>

      <!-- Stats Bar & Mode Indicator -->
      <div class="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div class="flex items-center gap-2" [class.text-rose-600]="isTracingMode">
          <span class="w-2.5 h-2.5 rounded-full border border-slate-900/10 shadow-sm"
                [ngClass]="isTracingMode ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'"></span>
          <span class="text-xs font-semibold text-slate-700">
            Chế độ: <strong>{{ isTracingMode ? 'TRACING REQUEST ID' : 'GIÁM SÁT TOÀN BỘ LOG' }}</strong>
          </span>
          <span class="font-mono text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200/50" *ngIf="isTracingMode">[{{ lastSearchedId }}]</span>
        </div>
        <div class="flex flex-wrap gap-2" *ngIf="logs.length > 0">
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md border shadow-sm bg-slate-50 text-slate-700 border-slate-200">Logs: <strong>{{ logs.length }}</strong></span>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md border shadow-sm bg-rose-50 text-rose-700 border-rose-200" *ngIf="getErrorCount() > 0">Errors: <strong>{{ getErrorCount() }}</strong></span>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md border shadow-sm bg-amber-50 text-amber-700 border-amber-200" *ngIf="getWarnCount() > 0">Warnings: <strong>{{ getWarnCount() }}</strong></span>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-md border shadow-sm bg-sky-50 text-sky-700 border-sky-200">Services: <strong>{{ getUniqueServicesCount() }}</strong></span>
        </div>
      </div>

      <!-- Action Panel: Search, Filter & Polling -->
      <div class="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <!-- Search and Navigation -->
        <div class="flex-1 min-w-[280px]">
          <form (ngSubmit)="searchTrace()">
            <div class="flex gap-2">
              <input 
                type="text" 
                [(ngModel)]="requestId" 
                name="requestId" 
                placeholder="Nhập Request ID (Ví dụ: 828cd802)..." 
                class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900"
              >
              <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md px-4 py-2 transition-colors shadow-sm whitespace-nowrap" [disabled]="loading">
                Trace ID
              </button>
              <button 
                type="button" 
                class="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-md px-4 py-2 transition-colors shadow-sm whitespace-nowrap" 
                *ngIf="isTracingMode" 
                (click)="exitTracingMode()"
              >
                Xem tất cả log
              </button>
            </div>
          </form>
        </div>

        <!-- Polling & Refresh Controls -->
        <div class="flex items-center gap-4">
          <button (click)="refreshLogs(false)" class="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-md px-4 py-2 transition-colors shadow-sm" [disabled]="loading" title="Tải lại ngay lập tức">
            Tải lại
          </button>
          
          <div class="flex items-center gap-2">
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" [(ngModel)]="autoRefresh" (change)="toggleAutoRefresh()" class="sr-only peer">
              <div class="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
            <span class="text-xs font-semibold text-slate-500" [class.text-slate-900]="autoRefresh">
              Tự động cập nhật (3s)
            </span>
          </div>
        </div>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- Left: Table Logs Panel -->
        <div class="lg:col-span-9 space-y-6">
          
          <!-- Filters Box -->
          <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4" *ngIf="logs.length > 0">
            <div class="flex flex-col gap-3">
              <!-- Level Filters -->
              <div class="flex items-center gap-3 flex-wrap">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider w-16 shrink-0">Mức độ:</span>
                <div class="flex gap-2 flex-wrap">
                  <button 
                    *ngFor="let lvl of ['ERROR', 'WARN', 'INFO', 'DEBUG']" 
                    type="button" 
                    class="px-2.5 py-1 rounded text-xs font-semibold border transition-all shadow-sm"
                    [ngClass]="{
                      'bg-rose-600 border-rose-600 text-white hover:bg-rose-500': selectedLevels.has(lvl) && lvl === 'ERROR',
                      'bg-amber-500 border-amber-500 text-white hover:bg-amber-400': selectedLevels.has(lvl) && lvl === 'WARN',
                      'bg-blue-600 border-blue-600 text-white hover:bg-blue-500': selectedLevels.has(lvl) && lvl === 'INFO',
                      'bg-slate-500 border-slate-500 text-white hover:bg-slate-400': selectedLevels.has(lvl) && lvl === 'DEBUG',
                      'bg-white border-slate-200 text-slate-600 hover:bg-slate-50': !selectedLevels.has(lvl)
                    }"
                    (click)="toggleLevelFilter(lvl)"
                  >
                    {{ lvl }}
                  </button>
                </div>
              </div>

              <!-- Service Filters -->
              <div class="flex items-center gap-3 flex-wrap" *ngIf="availableServices.length > 1">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider w-16 shrink-0">Dịch vụ:</span>
                <div class="flex gap-2 flex-wrap">
                  <button 
                    *ngFor="let service of availableServices" 
                    type="button" 
                    class="px-2.5 py-1 rounded text-xs font-semibold border transition-all shadow-sm"
                    [ngClass]="selectedServices.has(service) ? 'bg-slate-100 border-slate-350 text-slate-900 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
                    (click)="toggleServiceFilter(service)"
                  >
                    {{ service }}
                  </button>
                </div>
              </div>

              <!-- Inline Search Filter -->
              <div class="flex items-center gap-3 flex-wrap">
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider w-16 shrink-0">Lọc nhanh:</span>
                <input 
                  type="text" 
                  [(ngModel)]="textSearch" 
                  (ngModelChange)="applyFilters()" 
                  placeholder="Lọc tin nhắn..." 
                  class="w-full max-w-xs rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white text-slate-900"
                >
              </div>
            </div>
          </div>

          <!-- Table Wrapper -->
          <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div class="overflow-x-auto max-h-[700px]">
              <table class="w-full border-collapse text-left text-xs text-slate-600">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                    <th class="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-[130px]">Thời Gian</th>
                    <th class="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-[140px]">Dịch Vụ</th>
                    <th class="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-[80px]">Mức Độ</th>
                    <th class="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-[120px]">Request ID</th>
                    <th class="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Nội Dung Chi Tiết</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  
                  <!-- Loader / Skeleton Rows -->
                  <tr *ngIf="loading && logs.length === 0">
                    <td colspan="5" class="text-center py-10">
                      <div class="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-3"></div>
                      <p class="text-slate-500 font-semibold text-sm">Đang đọc dữ liệu log hệ thống...</p>
                    </td>
                  </tr>

                  <!-- Empty State -->
                  <tr *ngIf="!loading && filteredLogs.length === 0">
                    <td colspan="5" class="text-center py-10 text-slate-400 font-medium">
                      <h4 class="text-slate-900 font-bold text-sm mb-1">Không tìm thấy dòng log nào</h4>
                      <p class="text-xs text-slate-400 mb-3">Không có dữ liệu log tương thích với bộ lọc hoặc mã ID đang tìm.</p>
                      <button class="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded px-2.5 py-1.5 transition-colors shadow-sm" (click)="resetFilters()">Đặt lại bộ lọc</button>
                    </td>
                  </tr>

                  <!-- Log Row Loop -->
                  <ng-container *ngFor="let log of filteredLogs; let idx = index">
                    <tr 
                      [ngClass]="{
                        'hover:bg-slate-50/50': log.level !== 'ERROR' && log.level !== 'WARN',
                        'bg-rose-50/30 hover:bg-rose-50/50': log.level === 'ERROR',
                        'bg-amber-50/20 hover:bg-amber-50/40': log.level === 'WARN',
                        'bg-slate-50': expandedLogs.has(idx)
                      }"
                      class="transition-colors log-row cursor-pointer"
                      (click)="toggleRow(idx)"
                    >
                      <!-- Timestamp -->
                      <td class="px-4 py-3 font-mono text-xs text-slate-400 font-semibold whitespace-nowrap">{{ formatTimestamp(log.timestamp) }}</td>
                      
                      <!-- Service -->
                      <td class="px-4 py-3">
                        <span class="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          {{ log.service }}
                        </span>
                      </td>
                      
                      <!-- Level -->
                      <td class="px-4 py-3">
                        <span [ngClass]="{
                                'bg-rose-50 text-rose-700 border-rose-200': log.level === 'ERROR',
                                'bg-amber-50 text-amber-700 border-amber-200': log.level === 'WARN',
                                'bg-sky-50 text-sky-700 border-sky-200': log.level === 'INFO',
                                'bg-slate-50 text-slate-505 border-slate-200': log.level === 'DEBUG'
                              }"
                              class="border px-2 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap">
                          {{ log.level }}
                        </span>
                      </td>
                      
                      <!-- Request ID -->
                      <td class="px-4 py-3 font-mono text-xs font-semibold" (click)="$event.stopPropagation()">
                        <span 
                          *ngIf="log.requestId" 
                          class="text-blue-600 hover:text-blue-800 cursor-pointer underline" 
                          (click)="clickTraceId(log.requestId)"
                          [title]="'Click để trace Request ID này'"
                        >
                          {{ log.requestId }}
                        </span>
                        <span *ngIf="!log.requestId" class="text-slate-300">-</span>
                      </td>
                      
                      <!-- Message content -->
                      <td class="px-4 py-3">
                        <div class="flex items-center gap-2">
                          <span class="font-medium word-break-all text-slate-700"
                                [class.text-rose-700]="log.level === 'ERROR'"
                                [class.text-amber-850]="log.level === 'WARN'">
                            {{ getFirstLine(log.message) }}
                          </span>
                          <span class="bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ml-1" *ngIf="isMultiline(log.message)">
                            Stacktrace ({{ getLineCount(log.message) }} dòng)
                          </span>
                          <span class="text-slate-400 text-[9px] font-bold ml-auto shrink-0" *ngIf="isMultiline(log.message)">
                            {{ expandedLogs.has(idx) ? '▲' : '▼' }}
                          </span>
                        </div>
                      </td>
                    </tr>

                    <!-- Expandable Stacktrace Row -->
                    <tr *ngIf="expandedLogs.has(idx) && isMultiline(log.message)" class="bg-slate-50">
                      <td colspan="5" class="px-6 py-4 border-t border-slate-100">
                        <div class="space-y-2">
                          <div class="flex justify-between items-center">
                            <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Nội dung log & Stacktrace lỗi chi tiết:</span>
                            <button class="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[10px] font-bold rounded px-2.5 py-1.5 transition-colors shadow-sm" (click)="copyLogText(log.message); $event.stopPropagation()">
                              Sao chép nội dung log
                            </button>
                          </div>
                          <pre class="bg-slate-900 text-rose-400 rounded-lg p-4 font-mono text-xs overflow-x-auto whitespace-pre-wrap max-h-96 shadow-inner border border-slate-800"><code>{{ log.message }}</code></pre>
                        </div>
                      </td>
                    </tr>
                  </ng-container>

                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Right: Service Status Info -->
        <div class="lg:col-span-3 space-y-6 lg:sticky lg:top-6">
          <div class="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div class="pb-3 border-b border-slate-100 flex items-center">
              <h3 class="font-bold text-slate-900 text-sm">Giám Sát File Log</h3>
            </div>
            <p class="text-xs text-slate-400 font-medium">Thông tin các file log đang theo dõi ở các Microservices.</p>
            
            <div class="space-y-3" *ngIf="servicesInfo.length > 0">
              <div *ngFor="let info of servicesInfo" class="p-3 rounded-lg border border-slate-100 bg-slate-50/50 flex flex-col space-y-1">
                <div class="flex items-center text-xs font-bold text-slate-900">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>
                  <span class="truncate pr-2">{{ info.serviceName }}</span>
                  <span class="ml-auto text-[10px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded shrink-0">{{ formatBytes(info.fileSize) }}</span>
                </div>
                <div class="text-[10px] text-slate-400 font-mono truncate" [title]="info.logFilePath">Path: {{ info.logFilePath }}</div>
                <div class="text-[9px] text-slate-400 font-medium">Cập nhật: {{ info.lastModified }}</div>
              </div>
            </div>

            <div class="text-center py-6 text-xs text-slate-400 font-semibold italic" *ngIf="servicesInfo.length === 0">
              Chưa phát hiện file log nào. Đang quét...
            </div>

            <button class="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-md py-2.5 transition-colors shadow-sm" (click)="loadServicesInfo()">
              Làm Mới Thư Mục
            </button>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: []
})
export class TraceLogComponent implements OnInit, OnDestroy {
  requestId = '';
  lastSearchedId = '';
  isTracingMode = false;
  loading = false;
  
  logs: LogTrace[] = [];
  filteredLogs: LogTrace[] = [];
  servicesInfo: LogServiceInfo[] = [];

  // Config Limit
  logsLimit = 200;

  // Filters State
  availableServices: string[] = [];
  selectedServices: Set<string> = new Set();
  selectedLevels: Set<string> = new Set(['ERROR', 'WARN', 'INFO', 'DEBUG']);
  textSearch = '';

  // Polling State
  autoRefresh = false;
  private pollingTimer: any = null;

  // Row expansion index set
  expandedLogs: Set<number> = new Set();

  private logService = inject(LogService);
  private message = inject(NzMessageService);

  ngOnInit() {
    this.loadServicesInfo();
    this.refreshLogs(false);
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  loadServicesInfo() {
    this.logService.getLogServicesInfo().subscribe({
      next: (res) => {
        this.servicesInfo = res;
      },
      error: (err) => console.error('Error loading log services info', err)
    });
  }

  refreshLogs(silent: boolean = false) {
    if (!silent) {
      this.loading = true;
    }

    if (this.isTracingMode && this.lastSearchedId) {
      // Refresh current trace
      this.logService.traceLogs(this.lastSearchedId).subscribe({
        next: (res) => this.handleLogsResponse(res),
        error: (err) => this.handleLogsError(err)
      });
    } else {
      // Refresh monitoring recent logs
      this.logService.getRecentLogs(this.logsLimit).subscribe({
        next: (res) => this.handleLogsResponse(res),
        error: (err) => this.handleLogsError(err)
      });
    }
  }

  private handleLogsResponse(res: LogTrace[]) {
    this.logs = res;
    this.loading = false;
    
    // Extract available services from log records
    const servicesSet = new Set(this.logs.map(l => l.service));
    this.availableServices = Array.from(servicesSet).sort();

    // Check if new services appeared, if so add them to selected filters
    this.availableServices.forEach(s => {
      if (this.selectedServices.size === 0) {
        this.selectedServices.add(s);
      }
    });

    this.applyFilters();
  }

  private handleLogsError(err: any) {
    console.error('Failed to load logs', err);
    this.loading = false;
  }

  searchTrace() {
    const id = this.requestId.trim();
    if (!id) {
      this.exitTracingMode();
      return;
    }

    this.loading = true;
    this.isTracingMode = true;
    this.lastSearchedId = id;
    this.expandedLogs.clear();

    this.logService.traceLogs(id).subscribe({
      next: (res) => this.handleLogsResponse(res),
      error: (err) => {
        this.handleLogsError(err);
        this.message.error('Lỗi truy vấn trace log. Vui lòng kiểm tra Request ID hoặc Backend.');
      }
    });
  }

  clickTraceId(id: string) {
    this.requestId = id;
    this.searchTrace();
  }

  exitTracingMode() {
    this.requestId = '';
    this.lastSearchedId = '';
    this.isTracingMode = false;
    this.expandedLogs.clear();
    this.refreshLogs(false);
  }

  applyFilters() {
    this.filteredLogs = this.logs.filter(log => {
      // 1. Level Filter
      if (!this.selectedLevels.has(log.level)) {
        return false;
      }
      // 2. Service Filter
      if (this.selectedServices.size > 0 && !this.selectedServices.has(log.service)) {
        return false;
      }
      // 3. Text Search Filter
      if (this.textSearch.trim()) {
        const query = this.textSearch.toLowerCase().trim();
        return log.message.toLowerCase().includes(query) || 
               log.service.toLowerCase().includes(query) || 
               (log.requestId && log.requestId.toLowerCase().includes(query));
      }
      return true;
    });
  }

  toggleServiceFilter(service: string) {
    if (this.selectedServices.has(service)) {
      this.selectedServices.delete(service);
    } else {
      this.selectedServices.add(service);
    }
    this.applyFilters();
  }

  toggleLevelFilter(level: string) {
    if (this.selectedLevels.has(level)) {
      this.selectedLevels.delete(level);
    } else {
      this.selectedLevels.add(level);
    }
    this.applyFilters();
  }

  resetFilters() {
    this.selectedServices = new Set(this.availableServices);
    this.selectedLevels = new Set(['ERROR', 'WARN', 'INFO', 'DEBUG']);
    this.textSearch = '';
    this.applyFilters();
  }

  toggleRow(index: number) {
    if (this.expandedLogs.has(index)) {
      this.expandedLogs.delete(index);
    } else {
      this.expandedLogs.add(index);
    }
  }

  // Polling logic
  toggleAutoRefresh() {
    if (this.autoRefresh) {
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  private startPolling() {
    this.stopPolling();
    this.pollingTimer = setInterval(() => {
      this.refreshLogs(true);
    }, 3000); // Poll every 3 seconds
  }

  private stopPolling() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
      this.pollingTimer = null;
    }
  }

  // Helper getters
  getErrorCount(): number {
    return this.logs.filter(l => l.level === 'ERROR').length;
  }

  getWarnCount(): number {
    return this.logs.filter(l => l.level === 'WARN').length;
  }

  getUniqueServicesCount(): number {
    return new Set(this.logs.map(l => l.service)).size;
  }

  formatTimestamp(timestamp: string): string {
    if (!timestamp || timestamp.length < 19) return timestamp;
    // Show only the HH:mm:ss.SSS for readability
    return timestamp.substring(11, 23);
  }

  isMultiline(message: string): boolean {
    return message ? message.includes('\n') : false;
  }

  getFirstLine(message: string): string {
    if (!message) return '';
    return message.split('\n')[0];
  }

  getLineCount(message: string): number {
    if (!message) return 0;
    return message.split('\n').length;
  }

  copyLogText(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.message.success('Đã sao chép log vào clipboard!');
    }).catch(err => {
      console.error('Clipboard copy failed', err);
    });
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
