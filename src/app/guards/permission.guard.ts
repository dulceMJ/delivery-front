import { CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { inject } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { MessageService } from 'primeng/api';

export const permissionGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const router = inject(Router);
  const messageService = inject(MessageService);

  const token = localStorage.getItem('authToken'); // Cambiado de 'token' a 'authToken'
  const requiredRoles = route.data['roles'] as string[];

  const jwtHelper = new JwtHelperService();

  if (!token || jwtHelper.isTokenExpired(token)) {
    router.navigate(['/auth/login']);
    return false;
  }

  const decoded = jwtHelper.decodeToken(token);
  const userRole = decoded?.role;

  if (!requiredRoles.includes(userRole)) {
    messageService.add({
      severity: 'warn',
      summary: 'Acceso denegado',
      detail: 'No tienes permisos para acceder a esta sección',
      life: 5000
    });
    router.navigate(['/auth/login']);
    return false;
  }

  return true;
};