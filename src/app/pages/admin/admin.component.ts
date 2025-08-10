import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import * as L from 'leaflet';
import { io, Socket } from 'socket.io-client';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { PackageService, Package } from '../../services/package.service';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

interface Delivery {
  _id: string;
  username: string;
  status: 'working' | 'off';
  location?: { lat: number; lng: number };
}

interface StatusOption {
  label: string;
  value: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado';
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, DropdownModule, ToastModule],
  providers: [MessageService],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('packageForm') packageForm!: NgForm;
  map!: L.Map;
  markers: { [key: string]: L.Marker } = {};
  deliveries: Delivery[] = [];
  packages: Package[] = [];
  selectedDelivery: Delivery | null = null;
  displayModal: boolean = false;
  recipientName: string = '';
  address: string = '';
  assignedTo: string = '';
  status: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado' = 'En transito';
  packageStatuses: StatusOption[] = [
    { label: 'Pendiente', value: 'Pendiente' },
    { label: 'En tránsito', value: 'En transito' },
    { label: 'Entregado', value: 'Entregado' },
    { label: 'Regresado', value: 'Regresado' }
  ];
  private socket!: Socket;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private packageService: PackageService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadDeliveries();
    this.loadPackages();
    this.socket = io('http://localhost:4000', {
      auth: { token: this.authService.getToken() }
    });

    this.socket.on('connect', () => {
      console.log('Conectado a Socket.io:', this.socket.id);
      const user = this.authService.getUser();
      if (user && user._id) {
        this.socket.emit('join', { userId: user._id, role: 'admin' });
      } else {
        console.error('No se encontró userId');
      }
    });

    
    this.socket.on('locationUpdate', ({ userId, coords }) => {
      const delivery = this.deliveries.find(d => d._id === userId);
      if (delivery) {
        delivery.location = coords;
        this.updateMarkers();
        this.deliveries = [...this.deliveries];  
      }
    });

    this.socket.on('statusUpdate', ({ userId, status }) => {
      console.log(`Estado actualizado para ${userId}: ${status}`);
      const delivery = this.deliveries.find(d => d._id === userId);
      if (delivery) {
        delivery.status = status;
        this.updateMarkers();
        this.deliveries = [...this.deliveries];  
      } else {
        console.warn(`No se encontró repartidor con ID ${userId}`);
      }
    });

    this.socket.on('packageUpdate', ({ packageId, newStatus }) => {
      console.log(`Actualización de paquete recibida: ID=${packageId}, status=${newStatus}`);
      const pkg = this.packages.find(p => p._id === packageId);
      if (pkg) {
        pkg.status = newStatus;
        this.packages = [...this.packages]; 
        this.messageService.add({
          severity: 'info',
          summary: 'Actualización de Paquete',
          detail: `El paquete ${packageId} ha sido actualizado a ${newStatus}`
        });
      } else {
        console.warn(`No se encontró paquete con ID ${packageId}`);
      }
    });
    
    this.socket.on('connect_error', (error) => {
      console.error('Error de conexión Socket.io:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error de conexión',
        detail: 'No se pudo conectar al servidor en tiempo real'
      });
    });
  }

  ngAfterViewInit() {
    this.initMap();
  }


  initMap() {
    this.map = L.map('map').setView([19.4326, -99.1332], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Configurar ícono predeterminado de Leaflet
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
    this.updateMarkers();
  }


  loadDeliveries() {
    this.userService.getUsers().subscribe({
      next: (users: Delivery[]) => {
        this.deliveries = users;
        this.updateMarkers();
      },
      error: (error) => {
        console.error('Error fetching deliveries:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los repartidores' });
      }
    });
  }

  loadPackages() {
    this.packageService.getAllPackages().subscribe({
      next: (packages) => {
        this.packages = packages.map(pkg => ({
          ...pkg,
          status: this.mapStatus(pkg.status)
        }));
      },
      error: (error) => {
        console.error('Error fetching all packages:', error);
        let errorMessage = 'No se pudieron cargar los paquetes';
        if (error.status === 401) {
          errorMessage = 'Sesión no válida. Por favor, inicia sesión nuevamente.';
          this.authService.logout();
          this.router.navigate(['/login']);
        } else if (error.status === 403) {
          errorMessage = 'No tienes permiso para ver todos los paquetes.';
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

updateMarkers() {
  console.log('Actualizando marcadores:', this.deliveries);
  Object.values(this.markers).forEach(marker => marker.remove());
  this.markers = {};

  const activeDeliveries = this.deliveries.filter(
    delivery => delivery.status === 'working' && 
                delivery.location && 
                typeof delivery.location.lat === 'number' && 
                typeof delivery.location.lng === 'number'
  );

  activeDeliveries.forEach((delivery) => {
    if (delivery.location) { 
      console.log(`Añadiendo marcador para ${delivery.username}:`, delivery.location);
      const marker = L.marker([delivery.location.lat, delivery.location.lng])
        .addTo(this.map)
        .bindPopup(`Repartidor: ${delivery.username} (${delivery.status})`);
      this.markers[delivery._id] = marker;
    }
  });

  if (activeDeliveries.length > 0) {
    const bounds = L.latLngBounds(
      activeDeliveries.map(d => {
        if (d.location) { 
          return [d.location.lat, d.location.lng];
        }
        return [0, 0]; 
      })
    );
    this.map.fitBounds(bounds, { padding: [50, 50] }); 
    console.log('Mapa enfocado en Deliveries activos');
  } else {
    // (CDMX)
    this.map.setView([19.4326, -99.1332], 13);
  }
}

openAssignPackageModal(delivery: Delivery | null = null) {
  this.selectedDelivery = delivery;
  this.displayModal = true;
  this.recipientName = '';
  this.address = '';
  this.status = 'Pendiente';
  this.assignedTo = delivery ? delivery._id : ''; 
}

assignPackage() {
  if (!this.recipientName || !this.address || !this.assignedTo) {
    this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor completa todos los campos requeridos' });
    return;
  }

  console.log('Asignando paquete a deliveryId:', this.assignedTo); 
  this.packageService.addPackage(this.recipientName, this.address, this.assignedTo, this.status).subscribe({
    next: (response) => {
      this.displayModal = false;
      this.packageForm.resetForm();
      this.selectedDelivery = null;
      this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Paquete registrado correctamente' });
      this.loadPackages();
    
      const packageData = response.package || response; 
      this.socket.emit('newPackageAssigned', { 
        deliveryId: packageData.assignedTo || this.assignedTo, 
        packageData: packageData
      });
      console.log('Emitido newPackageAssigned para deliveryId:', packageData.assignedTo || this.assignedTo);
    },
    error: (error) => {
      console.error('Error assigning package:', error);
      let errorMessage = 'No se pudo registrar el paquete';
      if (error.status === 401) {
        errorMessage = 'Sesión no válida. Por favor, inicia sesión nuevamente.';
        this.authService.logout();
        this.router.navigate(['/login']);
      } else if (error.status === 400) {
        errorMessage = error.error?.message || 'Datos inválidos. Verifica los campos ingresados.';
      } else if (error.status === 0) {
        errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
      }
      this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMessage });
    }
  });
}
  getDeliveryName(deliveryId: string): string {
    const delivery = this.deliveries.find(d => d._id === deliveryId);
    return delivery ? delivery.username : 'Sin asignar';
  }

  getPackageCountByStatus(status: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado'): number {
    return this.packages.filter(pkg => pkg.status === status).length;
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
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}