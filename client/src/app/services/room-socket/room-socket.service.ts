import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Player } from '@app/interfaces/player';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RoomSocketService {
  socket: Socket | undefined;

  constructor() {}

  connect(): void {
    if (!this.socket || !this.socket.connected) {
      this.socket = io(environment.serverUrl, {
        withCredentials: true,
      });
    }
  }

  createRoom(organizerId: string, maxPlayers: number, player: Player): void {
    this.connect();
    if (this.socket) {
      this.socket.emit('createRoom', { organizerId, maxPlayers, player });
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = undefined;
    }
  }

  joinRoom(accessCode: string, player: Player): void {
    this.connect();
    if (this.socket) {
      this.socket.emit('joinRoom', { accessCode, player });
    }
  }

  lockRoom(accessCode: string): void {
    if (this.socket) {
      this.socket.emit('lockRoom', { accessCode });
    }
  }

  unlockRoom(accessCode: string): void {
    if (this.socket) {
      this.socket.emit('unlockRoom', { accessCode });
    }
  }

  startGame(accessCode: string): void {
    if (this.socket) {
      this.socket.emit('startGame', { accessCode });
    }
  }

  onRoomCreated(callback: (data: any) => void): void {
    this.socket?.on('roomCreated', callback);
  }

  onPlayerJoined(callback: (data: { players: Player[] }) => void): void {
    this.socket?.on('playerJoined', callback);
  }

  onRoomLocked(callback: (data: any) => void): void {
    this.socket?.on('roomLocked', callback);
  }

  onRoomUnlocked(callback: (data: any) => void): void {
    this.socket?.on('roomUnlocked', callback);
  }

  onGameStarted(callback: (data: any) => void): void {
    this.socket?.on('gameStarted', callback);
  }

  onRoomDestroyed(callback: (data: any) => void): void {
    this.socket?.on('roomDestroyed', callback);
  }

  onActionFailed(callback: (data: any) => void): void {
    this.socket?.on('actionFailed', callback);
  }

  onAdminFailed(callback: (data: any) => void): void {
    this.socket?.on('adminFailed', callback);
  }

  onPlayerLeft(callback: (data: any) => void): void {
    this.socket?.on('playerLeft', callback);
  }

  kickPlayer(accessCode: string, playerId: string): void {
    if (this.socket) {
      this.socket.emit('kickPlayer', { accessCode, playerId });
    }
  }
  
  onPlayerKicked(callback: (data: { playerId: string }) => void): void {
    this.socket?.on('playerKicked', callback);
  }
  
  onKicked(callback: (data: { message: string }) => void): void {
    this.socket?.on('kicked', callback);
  }
}
