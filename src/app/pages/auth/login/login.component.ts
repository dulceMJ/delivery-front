import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    ToastModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  providers: [MessageService]
})
export class LoginComponent {
  loginForm!: FormGroup;
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private messageService: MessageService
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const { username, password } = this.loginForm.value;

    this.authService.login(username, password).subscribe({
      next: (response) => {
        console.log('Login exitoso, respuesta:', response); 
        const user = this.authService.getUser();
        console.log('Usuario en localStorage:', user); 
        const role = user?.role;
        console.log('Rol del usuario:', role); 

        if (role === 'admin') {
          console.log('Redirigiendo a /admin');
          this.router.navigateByUrl('/admin', { replaceUrl: true });
        } else if (role === 'delivery') {
          console.log('Redirigiendo a /delivery');
          this.router.navigateByUrl('/delivery', { replaceUrl: true });
        } else {
          console.warn('Rol no válido, redirigiendo a /auth/login');
          this.router.navigateByUrl('/auth/login', { replaceUrl: true });
          this.messageService.add({
            severity: 'warn',
            summary: 'Rol no reconocido',
            detail: 'El usuario no tiene un rol válido',
            life: 5000
          });
        }
      },
      error: (err) => {
        console.error('Error en login:', err); 
        this.loading = false;
        this.error = 'Credenciales inválidas';
        this.messageService.add({
          severity: 'error',
          summary: 'Error de inicio de sesión',
          detail: 'Usuario o contraseña incorrectos',
          life: 5000
        });
      },
      complete: () => {
        console.log('Completado el proceso de login'); //
        this.loading = false;
      },
    });
  }
}