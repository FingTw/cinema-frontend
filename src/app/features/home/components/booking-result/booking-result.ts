import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Header } from '../../../../layout/header/header';

@Component({
  selector: 'app-booking-result',
  standalone: true,
  imports: [CommonModule, Header],
  templateUrl: './booking-result.html',
  styleUrl: './booking-result.css'
})
export class BookingResultComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  status: 'success' | 'fail' = 'fail';
  bookingId: string = '';

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.status = params['status'] === 'success' ? 'success' : 'fail';
      this.bookingId = params['bookingId'] || '';
    });
  }

  goHome() {
    this.router.navigate(['/']);
  }
}
