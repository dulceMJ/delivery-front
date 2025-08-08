// src/app/pages/delivery/delivery.component.ts
import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import * as L from 'leaflet';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

interface Package {
  _id: string;
  recipientName: string;
  address: string;
  status: 'En transito' | 'Entregado' | 'Regresado';
  createdAt: string;
}

interface StatusOption {
  label: string;
  value: 'En transito' | 'Entregado' | 'Regresado';
}

@Component({
  selector: 'app-delivery',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, DropdownModule],
  templateUrl: './delivery.component.html',
  styleUrls: ['./delivery.component.css']
})
export class DeliveryComponent implements OnInit, OnDestroy, AfterViewInit {
  map!: L.Map;
  currentLocationMarker!: L.Marker;
  packages: Package[] = [
    // Static sample data
    {
      _id: 'PKG-001',
      recipientName: 'Juan Pérez',
      address: 'Av. Reforma 123, CDMX',
      status: 'En transito',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'PKG-002',
      recipientName: 'María García',
      address: 'Calle Insurgentes 456, CDMX',
      status: 'En transito',
      createdAt: new Date().toISOString()
    }
  ];
  packageStatuses: StatusOption[] = [
    { label: 'En tránsito', value: 'En transito' },
    { label: 'Entregado', value: 'Entregado' },
    { label: 'Regresado', value: 'Regresado' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    // Initialize data if needed
  }

  ngAfterViewInit() {
    this.initMap();
    this.setCurrentLocation();
  }

  initMap() {
    this.map = L.map('map').setView([19.4326, -99.1332], 13); // Default to CDMX
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
    this.map.invalidateSize();
  }

  setCurrentLocation() {
    // Static location for demo purposes (CDMX coordinates)
    const currentLocation = { lat: 19.4326, lng: -99.1332 };
    
    this.currentLocationMarker = L.marker([currentLocation.lat, currentLocation.lng])
      .addTo(this.map)
      .bindPopup('Tu ubicación actual')
      .openPopup();
    
    this.map.setView([currentLocation.lat, currentLocation.lng], 13);
  }

  updatePackageStatus(pkg: Package, newStatus: 'En transito' | 'Entregado' | 'Regresado') {
    pkg.status = newStatus;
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
  }
}