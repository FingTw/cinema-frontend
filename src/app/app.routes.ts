import { Routes } from '@angular/router';
import { HomePage } from './features/home/components/home-page/home-page';
import { LoginComponent } from './features/auth/components/login/login';
import { RegisterComponent } from './features/auth/components/register/register';
import { adminGuard } from './core/guards/admin.guard';
import { staffGuard } from './core/guards/staff.guard';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'movie/:id', 
    loadComponent: () => import('./features/home/components/movie-detail/movie-detail').then(m => m.MovieDetailComponent) 
  },
  {
    path: 'booking/seats/:showtimeId',
    loadComponent: () => import('./features/home/components/seat-selection/seat-selection').then(m => m.SeatSelectionComponent)
  },
  {
    path: 'booking/result',
    loadComponent: () => import('./features/home/components/booking-result/booking-result').then(m => m.BookingResultComponent)
  },
  // User: Lịch sử đặt vé
  {
    path: 'my-bookings',
    loadComponent: () => import('./features/home/components/my-bookings/my-bookings').then(m => m.MyBookingsComponent)
  },
  // User: Thông tin cá nhân
  {
    path: 'profile',
    loadComponent: () => import('./features/home/components/profile/profile').then(m => m.ProfileComponent)
  },
  
  // Admin Routes (Clean Architecture Presentation Layer)
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layout/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/admin/pages/dashboard/dashboard').then(m => m.Dashboard) 
      },
      { 
        path: 'users', 
        loadComponent: () => import('./features/admin/pages/user-management/user-management').then(m => m.UserManagement) 
      },
      { 
        path: 'movies', 
        loadComponent: () => import('./features/admin/pages/movie-management/movie-management').then(m => m.MovieManagementComponent) 
      },
      { 
        path: 'facilities', 
        loadComponent: () => import('./features/admin/pages/facility-management/facility-management').then(m => m.FacilityManagementComponent) 
      },
      { 
        path: 'showtimes', 
        loadComponent: () => import('./features/admin/pages/showtime-management/showtime-management').then(m => m.ShowtimeManagementComponent) 
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/admin/pages/booking-management/booking-management').then(m => m.BookingManagementComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/admin/pages/system-settings/system-settings').then(m => m.SystemSettingsComponent)
      }
    ]
  },

  // Staff Routes
  {
    path: 'staff',
    canActivate: [staffGuard],
    loadComponent: () => import('./layout/staff-layout/staff-layout').then(m => m.StaffLayout),
    children: [
      { path: '', redirectTo: 'pos', pathMatch: 'full' },
      {
        path: 'pos',
        loadComponent: () => import('./features/staff/pages/pos/pos').then(m => m.PosComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('./features/admin/pages/booking-management/booking-management').then(m => m.BookingManagementComponent)
      },
      {
        path: 'checkin',
        loadComponent: () => import('./features/staff/pages/ticket-checkin/ticket-checkin').then(m => m.TicketCheckinComponent)
      },
      {
        path: 'showtimes',
        loadComponent: () => import('./features/admin/pages/showtime-management/showtime-management').then(m => m.ShowtimeManagementComponent)
      }
    ]
  }
];

