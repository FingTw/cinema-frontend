import {
  Component, inject, OnInit, signal, AfterViewInit, ViewChild, ElementRef, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDashboardService, DashboardStats, RevenueReportRow } from '@core/services/admin-dashboard.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {
  private dashboardService = inject(AdminDashboardService);

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  exportingPdf = signal(false);
  exportingXlsx = signal(false);

  showPreviewModal = signal(false);
  previewRows = signal<RevenueReportRow[]>([]);
  loadingPreview = signal(false);
  previewError = signal<string | null>(null);

  @ViewChild('barChartCanvas') barChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChartCanvas') lineChartRef!: ElementRef<HTMLCanvasElement>;

  private barChart: Chart | null = null;
  private lineChart: Chart | null = null;

  ngOnInit(): void {
    this.loadStats();
  }

  ngAfterViewInit(): void {
    // Charts are initialized after stats load
  }

  private initCharts(): void {
    setTimeout(() => {
      if (this.barChartRef?.nativeElement) {
        this.initBarChart();
      }
      if (this.lineChartRef?.nativeElement) {
        this.initLineChart();
      }
    }, 100);
  }

  private initBarChart(): void {
    if (this.barChart) { this.barChart.destroy(); }

    const ctx = this.barChartRef.nativeElement.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 0, 220);
    gradient.addColorStop(0, 'rgba(81, 102, 255, 1)');
    gradient.addColorStop(1, 'rgba(130, 93, 245, 1)');

    this.barChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['01', '02', '03', '04', '05', '06', '07', '08', '09'],
        datasets: [{
          label: 'Vé bán ra',
          data: [820, 932, 501, 734, 890, 650, 900, 460, 800],
          backgroundColor: 'rgba(255,255,255,0.85)',
          borderRadius: 6,
          borderSkipped: false,
          barPercentage: 0.6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(255,255,255,0.95)',
            titleColor: '#111',
            bodyColor: '#555',
            borderColor: 'rgba(0,0,0,0.05)',
            borderWidth: 1,
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.15)' },
            ticks: { color: 'rgba(255,255,255,0.8)', font: { size: 11 } },
            border: { display: false }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.15)' },
            ticks: { color: 'rgba(255,255,255,0.8)', font: { size: 11 } },
            border: { display: false }
          }
        }
      }
    });

    // Apply gradient background to the canvas container
    const canvas = this.barChartRef.nativeElement;
    canvas.style.borderRadius = '12px';
  }

  private initLineChart(): void {
    if (this.lineChart) { this.lineChart.destroy(); }

    const ctx = this.lineChartRef.nativeElement.getContext('2d')!;
    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Doanh thu',
            data: [50, 300, 220, 260, 490, 250, 390, 230, 490],
            borderColor: '#1890ff',
            backgroundColor: 'rgba(24, 144, 255, 0.08)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#1890ff',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            borderWidth: 2.5,
          },
          {
            label: 'Vé bán ra',
            data: [50, 80, 170, 300, 290, 290, 340, 250, 390],
            borderColor: '#722ed1',
            backgroundColor: 'rgba(114, 46, 209, 0.08)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#722ed1',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            borderWidth: 2.5,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              color: '#595959',
              font: { size: 12 }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255,255,255,0.98)',
            titleColor: '#111',
            bodyColor: '#555',
            borderColor: '#e8e8e8',
            borderWidth: 1,
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#8c8c8c', font: { size: 11 } },
            border: { display: false }
          },
          y: {
            grid: { color: '#f0f0f0', lineWidth: 1 },
            ticks: { color: '#8c8c8c', font: { size: 11 } },
            border: { display: false }
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.barChart?.destroy();
    this.lineChart?.destroy();
  }

  loadStats(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dashboardService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
        this.initCharts();
      },
      error: (err) => {
        this.error.set('Không thể tải dữ liệu Dashboard.');
        this.loading.set(false);
        console.error('Dashboard error:', err);
      }
    });
  }

  openPreviewModal(): void {
    this.showPreviewModal.set(true);
    this.loadingPreview.set(true);
    this.previewError.set(null);
    this.dashboardService.getRevenueReportPreview().subscribe({
      next: (data) => {
        this.previewRows.set(data);
        this.loadingPreview.set(false);
      },
      error: (err) => {
        this.previewError.set('Không thể tải dữ liệu xem trước báo cáo.');
        this.loadingPreview.set(false);
        console.error('Error loading preview:', err);
      }
    });
  }

  closePreviewModal(): void {
    this.showPreviewModal.set(false);
    this.previewRows.set([]);
    this.previewError.set(null);
  }

  exportPdfReport(): void {
    this.exportingPdf.set(true);
    this.dashboardService.getRevenueReportPdf().subscribe({
      next: (blob) => {
        const fileURL = URL.createObjectURL(blob);
        const win = window.open(fileURL, '_blank');
        if (win) { win.focus(); } else {
          const a = document.createElement('a');
          a.href = fileURL;
          a.download = 'revenue_report.pdf';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        this.exportingPdf.set(false);
        this.closePreviewModal();
      },
      error: () => {
        alert('Lỗi khi xuất bản báo cáo PDF!');
        this.exportingPdf.set(false);
      }
    });
  }

  exportXlsxReport(): void {
    this.exportingXlsx.set(true);
    this.dashboardService.getRevenueReportXlsx().subscribe({
      next: (blob) => {
        const fileURL = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = fileURL;
        a.download = 'revenue_report.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        this.exportingXlsx.set(false);
        this.closePreviewModal();
      },
      error: () => {
        alert('Lỗi khi xuất bản báo cáo Excel!');
        this.exportingXlsx.set(false);
      }
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  }
}
