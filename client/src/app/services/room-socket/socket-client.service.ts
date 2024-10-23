import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
// code pris du cours https://gitlab.com/nikolayradoev/socket-io-exemple.git
@Injectable({
    providedIn: 'root',
})
export class SocketClientService {
    socket: Socket;
    isSocketAlive() {
        return this.socket && this.socket.connected;
    }
    connect() {
        this.socket = io(environment.serverUrl, {
            transports: ['websocket'],
            withCredentials: true,
        });
    }
    disconnect() {
        this.socket.disconnect();
        console.log('socket disconnected');
    }

    on<T>(event: string, action: (data: T) => void): void {
        this.socket.on(event, action);
    }
    // le eslint est desactivé pour cette fonction car le type de callback est inconnu
    // eslint-disable-next-line
    send<T>(event: string, data: T, callback?: Function): void {
        this.socket.emit(event, ...[data, callback].filter((x) => x));
    }
}
