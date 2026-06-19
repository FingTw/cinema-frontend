import { Routes } from '@angular/router';
import { HomePage } from '@views/home/pages/home-page/home-page';
import { LoginComponent } from '@views/auth/pages/login/login';
import { RegisterComponent } from '@views/auth/pages/register/register';
import { adminGuard } from '@core/guards/admin.guard';
import { staffGuard } from '@core/guards/staff.guard';
import { authGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'movies',
    loadComponent: () => import('@views/home/pages/movies/movies').then(m => m.Movies)
  },
  { 
    path: 'movie/:id', 
    loadComponent: () => import('@views/home/pages/movie-detail/movie-detail').then(m => m.MovieDetailComponent) 
  },
  {
    path: 'booking/seats/:showtimeId',
    loadComponent: () => import('@views/home/pages/seat-selection/seat-selection').then(m => m.SeatSelectionComponent)
  },
  {
    path: 'booking/result',
    loadComponent: () => import('@views/home/pages/booking-result/booking-result').then(m => m.BookingResultComponent)
  },
  // User: Lịch sử đặt vé
  {
    path: 'my-bookings',
    loadComponent: () => import('@views/home/pages/my-bookings/my-bookings').then(m => m.MyBookingsComponent)
  },
  // User: Thông tin cá nhân
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('@views/home/pages/profile/profile').then(m => m.ProfileComponent)
  },
  
  // Admin Routes (Clean Architecture Presentation Layer)
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('@layouts/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('@views/dashboard/pages/dashboard/dashboard').then(m => m.Dashboard) 
      },
      { 
        path: 'users', 
        loadComponent: () => import('@views/user-management/pages/user-management/user-management').then(m => m.UserManagement) 
      },
      { 
        path: 'roles', 
        loadComponent: () => import('@views/role-management/pages/role-management/role-management').then(m => m.RoleManagementComponent) 
      },
      { 
        path: 'movies', 
        loadComponent: () => import('@views/movie-management/pages/movie-management/movie-management').then(m => m.MovieManagementComponent) 
      },
      { 
        path: 'facilities', 
        loadComponent: () => import('@views/facility-management/pages/facility-management/facility-management').then(m => m.FacilityManagementComponent) 
      },
      {
        path: 'genres',
        loadComponent: () => import('@views/genre-management/pages/genre-management/genre-management').then(m => m.GenreManagementComponent)
      },
      {
        path: 'cinemas',
        loadComponent: () => import('@views/cinema-management/pages/cinema-management/cinema-management').then(m => m.CinemaManagementComponent)
      },
      { 
        path: 'showtimes', 
        loadComponent: () => import('@views/showtime-management/pages/showtime-management/showtime-management').then(m => m.ShowtimeManagementComponent) 
      },
      {
        path: 'bookings',
        loadComponent: () => import('@views/booking-management/pages/booking-management/booking-management').then(m => m.BookingManagementComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('@views/system-settings/pages/system-settings/system-settings').then(m => m.SystemSettingsComponent)
      },
      {
        path: 'logs',
        loadComponent: () => import('@views/trace-log/pages/trace-log/trace-log').then(m => m.TraceLogComponent)
      },
      {
        path: 'sessions',
        loadComponent: () => import('@views/session-management/pages/session-management/session-management.component').then(m => m.SessionManagementComponent)
      },
      {
        path: 'home-management',
        loadComponent: () => import('@views/home-management/pages/home-management/home-management.component').then(m => m.HomeManagementComponent)
      }
    ]
  },

  // Staff Routes
  {
    path: 'staff',
    canActivate: [staffGuard],
    loadComponent: () => import('@layouts/staff-layout/staff-layout').then(m => m.StaffLayout),
    children: [
      { path: '', redirectTo: 'pos', pathMatch: 'full' },
      {
        path: 'pos',
        loadComponent: () => import('@views/staff/pages/pos/pos').then(m => m.PosComponent)
      },
      {
        path: 'bookings',
        loadComponent: () => import('@views/booking-management/pages/booking-management/booking-management').then(m => m.BookingManagementComponent)
      },
      {
        path: 'checkin',
        loadComponent: () => import('@views/staff/pages/ticket-checkin/ticket-checkin').then(m => m.TicketCheckinComponent)
      },
      {
        path: 'showtimes',
        loadComponent: () => import('@views/showtime-management/pages/showtime-management/showtime-management').then(m => m.ShowtimeManagementComponent)
      }
    ]
  }
];

