import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Package {
  _id: string;
  recipientName: string;
  address: string;
  assignedTo: string;
  status: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado';
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl = 'http://localhost:4000/api/packages';

  constructor(private http: HttpClient, private authService: AuthService) {}

  addPackage(recipientName: string, address: string, assignedTo: string, status: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado'): Observable<any> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}/add`, { recipientName, address, assignedTo, status }, { headers });
  }

  getAllPackages(): Observable<Package[]> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Package[]>(`${this.apiUrl}/all`, { headers });
  }

  getAssignedPackages(): Observable<Package[]> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Package[]>(`${this.apiUrl}/assigned`, { headers });
  }

  updatePackageStatus(packageId: string, status: string): Observable<any> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.put(`${this.apiUrl}/${packageId}/status`, { status }, { headers });
  }
}