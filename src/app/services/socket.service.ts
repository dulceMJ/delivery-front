import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:4000', {
      auth: { token: localStorage.getItem('token') }
    });
  }

  onLocationUpdate(): Observable<any> {
    return new Observable((observer) => {
      this.socket.on('locationUpdate', (data) => {
        observer.next(data);
      });
    });
  }

  disconnect() {
    this.socket.disconnect();
  }
}