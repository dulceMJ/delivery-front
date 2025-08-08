import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Package {
  _id: string;
  recipientName: string;
  address: string;
  assignedTo: string;
  status: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl = 'http://localhost:4000/api/packages';

  constructor(private http: HttpClient) {}

  addPackage(recipientName: string, address: string, assignedTo: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, { recipientName, address, assignedTo });
  }

  getAssignedPackages(): Observable<Package[]> {
    return this.http.get<Package[]>(`${this.apiUrl}/assigned`);
  }

  updatePackageStatus(packageId: string, status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${packageId}/status`, { status });
  }
}