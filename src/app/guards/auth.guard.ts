import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';

export const authGuard: CanActivateFn = (route, state) => {
  const jwtHelper = new JwtHelperService();
  const router = inject(Router);

  const token = localStorage.getItem('authToken'); // Cambiado de 'access_token' a 'authToken'

  // Verifica si el token existe y no está expirado
  if (token && !jwtHelper.isTokenExpired(token)) {
    return true;
  }

  // Redirecciona al login si no hay token válido
  router.navigate(['/auth/login']);
  return false;
};