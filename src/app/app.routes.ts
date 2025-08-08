
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/auth/login/login.component';
import { permissionGuard } from './guards/permission.guard';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: 'auth/login', component: LoginComponent },

  {
    path: 'admin',
    canActivate: [authGuard, permissionGuard],
    data: { roles: ['admin'] },
    loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent),
  },
  {
    path: 'delivery',
    canActivate: [authGuard, permissionGuard],
    data: { roles: ['delivery'] },
    loadComponent: () => import('./pages/delivery/delivery.component').then(m => m.DeliveryComponent),
  },
  { path: '**', redirectTo: 'auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
