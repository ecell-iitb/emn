import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DashboardService } from '../services/dashboard.service';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import Swal from 'sweetalert2';

export const dashboardGuard = () => {
  const authService = inject(AuthService);
  const dashboardService = inject(DashboardService);
  const router = inject(Router);

  return authService.currentUser$.pipe(
    map(user => {
      if (!user) {
        router.navigate(['/login']);
        return false;
      }

      // Check dashboard access by making a quick API call
      const userType = localStorage.getItem('user_type');
      const dashboardCall = userType === 'mentor' 
        ? dashboardService.getMentorDashboard() 
        : dashboardService.getStartupDashboard();

      dashboardCall.subscribe({
        next: () => {
          // Access granted, continue
        },
        error: (error) => {
          if (error.status === 403 && error.error?.error === 'Dashboard access denied') {
            Swal.fire({
              title: 'Access Denied',
              text: error.error.message || 'Your dashboard access is currently disabled. Please contact support.',
              icon: 'warning',
              confirmButtonText: 'OK',
              allowOutsideClick: false,
              allowEscapeKey: false
            }).then(() => {
              router.navigate(['/']);
            });
          }
        }
      });

      return true;
    }),
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    })
  );
};