
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  if (!authService.isTokenExpired()) {
    return true;
  }

  authService.logout();

  return router.createUrlTree(['/auth/login']);
};
