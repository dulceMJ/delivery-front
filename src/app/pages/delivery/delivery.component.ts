import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import * as L from 'leaflet';
import { io, Socket } from 'socket.io-client'; 
import { AuthService } from '../../services/auth.service';
import { PackageService, Package } from '../../services/package.service';
import { Router } from '@angular/router';

interface StatusOption {
  label: string;
  value: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado';
}

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DropdownModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './delivery.component.html',
  styleUrls: ['./delivery.component.css']
})
export class DeliveryComponent implements OnInit, OnDestroy, AfterViewInit {
  map!: L.Map;
  currentLocationMarker!: L.Marker;
  packages: Package[] = [];
  packageStatuses: StatusOption[] = [
    { label: 'Pendiente', value: 'Pendiente' },
    { label: 'En tránsito', value: 'En transito' },
    { label: 'Entregado', value: 'Entregado' },
    { label: 'Regresado', value: 'Regresado' }
  ];
  selectedStatus: { [key: string]: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado' } = {};
  private socket!: Socket;
  private locationInterval: any;

  constructor(
    private authService: AuthService,
    private packageService: PackageService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadAssignedPackages();
    this.socket = io('http://localhost:4000', {
      auth: { token: this.authService.getToken() }
    });

    this.socket.on('connect', () => {
      console.log('Conectado a Socket.io:', this.socket.id);
      const user = this.authService.getUser();
      if (user && user._id) {
        this.socket.emit('join', { userId: user._id, role: 'delivery' });
      } else {
        console.error('No se encontró userId');
      }
    });

    this.socket.on('newPackageAssigned', ({ packageData }) => {
      console.log('Nuevo paquete asignado recibido:', packageData); 
      setTimeout(() => {
        this.loadAssignedPackages();
      }, 500); 
      this.messageService.add({
        severity: 'info',
        summary: 'Nuevo Paquete',
        detail: 'Te han asignado un nuevo paquete. Revisa tu lista.'
      });
    });
  }

  updatePackageStatus(pkg: Package, newStatus: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado') {
    this.confirmationService.confirm({
      message: `¿Estás seguro de cambiar el estado del paquete ${pkg._id} a ${newStatus}?`,
      header: 'Confirmar Cambio de Estado',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        const originalStatus = pkg.status;
        this.packageService.updatePackageStatus(pkg._id, newStatus).subscribe({
          next: () => {
            pkg.status = newStatus;
            this.messageService.add({
              severity: 'success',
              summary: 'Éxito',
              detail: `Estado del paquete ${pkg._id} actualizado a ${newStatus}`
            });
            this.socket.emit('packageUpdate', { packageId: pkg._id, newStatus });
          },
          error: (error) => {
            console.error('Error updating package status:', error);
            pkg.status = originalStatus;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: error.error?.msg || 'No se pudo actualizar el estado del paquete'
            });
          }
        });
      },
      reject: () => {
        this.selectedStatus[pkg._id] = pkg.status;
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelado',
          detail: 'Cambio de estado cancelado'
        });
      }
    });
  }

  ngAfterViewInit() {
    this.initMap();
    this.startLocationUpdates();
  }

  initMap() {
    this.map = L.map('map').setView([19.4326, -99.1332], 13); // Default CDMX
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Configurar icono predeterminado de Leaflet
    const customIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = customIcon;

    this.map.invalidateSize();
  }

  startLocationUpdates() {
    if (navigator.geolocation) {
      this.locationInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            this.updateLocationMarker(latitude, longitude);
            this.map.setView([latitude, longitude], 13);
            // Enviar ubicación al servidor
            const user = this.authService.getUser();
            if (user && user._id) {
              this.socket.emit('locationUpdate', {
                userId: user._id,
                coords: { lat: latitude, lng: longitude }
              });
            } else {
              console.error('No se encontró userId para enviar ubicación');
            }
          },
          (error) => {
            console.error('Geolocation error:', error);
            this.messageService.add({
              severity: 'warn',
              summary: 'Ubicación no disponible',
              detail: 'No se pudo obtener tu ubicación.'
            });
          }
        );
      }, 10000);// Cada 10 segundos
    } else {
      console.warn('Geolocation not supported');
      this.messageService.add({
        severity: 'warn',
        summary: 'Ubicación no soportada',
        detail: 'Tu navegador no soporta geolocalización.'
      });
    }
  }

  private updateLocationMarker(lat: number, lng: number) {
    if (this.currentLocationMarker) {
      this.currentLocationMarker.setLatLng([lat, lng]);
    } else {
      this.currentLocationMarker = L.marker([lat, lng])
        .addTo(this.map)
        .bindPopup('Tu ubicación actual')
        .openPopup();
    }
  }

  loadAssignedPackages() {
    this.packageService.getAssignedPackages().subscribe({
      next: (packages) => {
        this.packages = packages.map(pkg => ({
          ...pkg,
          status: this.mapStatus(pkg.status)
        }));
        console.log('Paquetes asignados cargados:', this.packages); 
      },
      error: (error) => {
        console.error('Error fetching assigned packages:', error);
        let errorMessage = 'No se pudieron cargar los paquetes asignados';
        if (error.status === 401) {
          errorMessage = 'Sesión no válida. Por favor, inicia sesión nuevamente.';
          this.authService.logout();
          this.router.navigate(['/login']);
        } else if (error.status === 403) {
          errorMessage = 'No tienes permiso para ver los paquetes asignados.';
        } else if (error.status === 0) {
          errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
        }
        this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMessage });
      }
    });
  }

  private mapStatus(backendStatus: string): 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado' {
    switch (backendStatus) {
      case 'pending':
        return 'Pendiente';
      case 'in_transit':
        return 'En transito';
      case 'delivered':
        return 'Entregado';
      case 'returned':
        return 'Regresado';
      case 'Pendiente':
      case 'En transito':
      case 'Entregado':
      case 'Regresado':
        return backendStatus;
      default:
        console.warn(`Unknown status: ${backendStatus}`);
        return 'Pendiente';
    }
  }

  logout() {
    this.authService.logout();
    console.log('Sesión cerrada');
    this.router.navigate(['/login']);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
    if (this.locationInterval) {
      clearInterval(this.locationInterval);
    }
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}