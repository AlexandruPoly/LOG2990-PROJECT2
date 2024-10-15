import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class RoomSocketService {
    socket: Socket;

    connect(): void {
        if (!this.isSocketAlive()) {
            this.socket = io(environment.serverUrl, {
                withCredentials: true,
            });
        }
    }

    isSocketAlive() {
        return this.socket && this.socket.connected;
    }
    disconnect(): void {
        this.socket.disconnect();
    }

    on<T>(event: string, action: (data: T) => void): void {
        this.socket.on(event, action);
    }

    send<T>(event: string, data: T, callback?: (data: { success: boolean; reason: string }) => void): void {
        this.socket.emit(event, ...[data, callback].filter((x) => x));
    }
}
