
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Package {
  _id: string;
  recipientName: string;
  address: string;
  assignedTo: string;
  status: 'Pendiente' | 'En transito' | 'Entregado' | 'Regresado';
  createdAt: string;
}

export interface CreatePackageResponse {
  msg: string;
  package: Package;
}

export interface UpdatePackageResponse {
  msg: string;
  paquete: Package;
}

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private readonly apiUrl = `${environment.apiUrl}/packages`;
  constructor(private http: HttpClient) {}

  addPackage(
    recipientName: string,
    address: string,
    assignedTo: string,
    status: Package['status']
  ): Observable<CreatePackageResponse> {
    return this.http.post<CreatePackageResponse>(
      `${this.apiUrl}/add`,
      { recipientName, address, assignedTo, status }
    );
  }

  getAllPackages(): Observable<Package[]> {
    return this.http.get<Package[]>(`${this.apiUrl}/all`);
  }

  getAssignedPackages(): Observable<Package[]> {
    return this.http.get<Package[]>(`${this.apiUrl}/assigned`);
  }

  updatePackageStatus(
    packageId: string,
    status: Package['status']
  ): Observable<UpdatePackageResponse> {
    return this.http.put<UpdatePackageResponse>(
      `${this.apiUrl}/${packageId}/status`,
      { status }
    );
  }
}
