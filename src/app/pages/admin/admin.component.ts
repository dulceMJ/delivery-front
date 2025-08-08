import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import * as L from 'leaflet';
import { AuthService } from '../../services/auth.service'; 
import { Router } from '@angular/router'; 
import { Subscription } from 'rxjs';

interface Delivery {
  _id: string;
  username: string;
  status: 'working' | 'off';
  location?: { lat: number; lng: number };
}

interface Package {
  _id: string;
  recipientName: string;
  address: string;
  assignedTo: string;
  status: 'En transito' | 'Entregado' | 'Regresado';
  createdAt: string;
}

interface StatusOption {
  label: string;
  value: 'En transito' | 'Entregado' | 'Regresado';
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, DropdownModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy, AfterViewInit {
  map!: L.Map;
  markers: { [key: string]: L.Marker } = {};
  deliveries: Delivery[] = [
    { _id: '1', username: 'Repartidor 1', status: 'working', location: { lat: 19.4326, lng: -99.1332 } },
    { _id: '2', username: 'Repartidor 2', status: 'off', location: { lat: 19.4400, lng: -99.1300 } },
  ];
  packages: Package[] = [];
  selectedDelivery: Delivery | null = null;
  displayModal: boolean = false;
  packageId: string = '';
  recipientName: string = '';
  address: string = '';
  assignedTo: string = '';
  status: 'En transito' | 'Entregado' | 'Regresado' = 'En transito';
  packageStatuses: StatusOption[] = [
    { label: 'En tránsito', value: 'En transito' },
    { label: 'Entregado', value: 'Entregado' },
    { label: 'Regresado', value: 'Regresado' }
  ];
  socketSubscription!: Subscription;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    // Initialize data if needed, but don't call loadDeliveries here
  }

  ngAfterViewInit() {
    this.initMap();
    this.loadDeliveries(); // Move loadDeliveries to after map initialization
  }

  initMap() {
    this.map = L.map('map').setView([19.4326, -99.1332], 13); // Centro en CDMX
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
    this.map.invalidateSize();
  }

  loadDeliveries() {
    this.updateMarkers();
  }

  updateMarkers() {
    // Clear existing markers
    Object.values(this.markers).forEach(marker => marker.remove());
    this.markers = {};

    // Add new markers
    this.deliveries.forEach((delivery) => {
      if (delivery.location && delivery.location.lat && delivery.location.lng) {
        const marker = L.marker([delivery.location.lat, delivery.location.lng])
          .addTo(this.map)
          .bindPopup(`Repartidor: ${delivery.username} (${delivery.status})`);
        this.markers[delivery._id] = marker;
      }
    });
  }

  openAssignPackageModal(delivery: Delivery) {
    this.selectedDelivery = delivery;
    this.displayModal = true;
    this.packageId = `PKG-${this.packages.length + 1}`;
    this.recipientName = '';
    this.address = '';
    this.status = 'En transito';
    this.assignedTo = delivery._id;
  }

  assignPackage() {
    const newPackage: Package = {
      _id: this.packageId,
      recipientName: this.recipientName,
      address: this.address,
      assignedTo: this.assignedTo,
      status: this.status,
      createdAt: new Date().toISOString(),
    };
    this.packages.push(newPackage);
    this.displayModal = false;
  }

  getDeliveryName(deliveryId: string): string {
    const delivery = this.deliveries.find(d => d._id === deliveryId);
    return delivery ? delivery.username : 'Sin asignar';
  }

  getPackageCountByStatus(status: 'En transito' | 'Entregado' | 'Regresado'): number {
    return this.packages.filter(pkg => pkg.status === status).length;
  }

  logout() {
    this.authService.logout(); // Use AuthService logout method
    console.log('Sesión cerrada');
    this.router.navigate(['/login']); // Navigate to login page
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
    if (this.socketSubscription) {
      this.socketSubscription.unsubscribe();
    }
  }
}