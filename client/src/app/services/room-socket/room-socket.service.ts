import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root',
})
export class RoomSocketService {
  socket: Socket;

  constructor() {}

  connect(): void {
    if (!this.isSocketAlive()) {
      console.log('Connecting to server');
      this.socket = io(environment.serverUrl, {
        withCredentials: true,
      });
    }
  }

  isSocketAlive() {
    return this.socket && this.socket.connected;
  }
  disconnect(): void {
      console.log('Disconnecting to server');
      this.socket.disconnect();
  }
  
  on<T>(event: string, action: (data: T) => void): void {
    this.socket.on(event, action);
  }

  send<T>(event: string, data: T, callback?: Function): void {
    this.socket.emit(event, ...([data, callback].filter(x => x)));
  }
}
