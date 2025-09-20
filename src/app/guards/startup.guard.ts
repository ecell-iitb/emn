import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map } from 'rxjs/operators';

export const startupGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.currentUser$.pipe(
    map(user => {
      if (!user) {
        router.navigate(['/login']);
        return false;
      }
      if (user.user_type !== 'startup') {
        router.navigate(['/dashboard']);
        return false;
      }
      return true;
    })
  );
};