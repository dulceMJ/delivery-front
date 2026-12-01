
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { AuthService } from '../services/auth.service';

export const permissionGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const messageService = inject(MessageService);
  const authService = inject(AuthService);

  if (authService.isTokenExpired()) {
    authService.logout();
    return router.createUrlTree(['/auth/login']);
  }

  const userRole = authService.getUser()?.role;
  const requiredRoles = route.data['roles'] as string[] | undefined;

  if (!userRole || !requiredRoles?.includes(userRole)) {
    messageService.add({
      severity: 'warn',
      summary: 'Acceso denegado',
      detail: 'No tienes permisos para acceder a esta sección',
      life: 5000
    });

    return router.createUrlTree(['/auth/login']);
  }

  return true;
};
