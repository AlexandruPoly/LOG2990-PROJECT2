import { Injectable } from '@nestjs/common';
import { Character } from '@app/interfaces/character';

interface PlayerData {
  id: string;
  name: string;
  character: Character;
  socketId: string;
  isAdmin: boolean;
}

interface RoomData {
  accessCode: string;
  organizerId: string;
  isLocked: boolean;
  isStarted: boolean;
  players: PlayerData[];
  maxPlayers: number;
}

@Injectable()
export class RoomService {
  private rooms: Map<string, RoomData> = new Map();
  private socketIdToPlayerData: Map<string, { accessCode: string; playerId: string }> = new Map();

  createRoom(organizerId: string, maxPlayers: number): RoomData {
    const accessCode = this.generateUniqueAccessCode();
    const room: RoomData = {
      accessCode,
      organizerId,
      isLocked: false,
      isStarted: false,
      players: [],
      maxPlayers,
    };
    this.rooms.set(accessCode, room);
    return room;
  }

  private generateUniqueAccessCode(): string {
    let code: string;
    do {
      code = Math.floor(1000 + Math.random() * 9000).toString();
    } while (this.rooms.has(code));
    return code;
  }

  getRoom(accessCode: string): RoomData | undefined {
    return this.rooms.get(accessCode);
  }

  addPlayerToRoom(accessCode: string, player: PlayerData): boolean {
    const room = this.rooms.get(accessCode);
    if (room && !room.isLocked && room.players.length < room.maxPlayers) {
      room.players.push(player);
      this.socketIdToPlayerData.set(player.socketId, { accessCode, playerId: player.id });
      if (room.players.length >= room.maxPlayers) {
        room.isLocked = true;
      }
      return true;
    }
    return false;
  }

  removePlayerFromRoom(accessCode: string, playerId: string): void {
    const room = this.rooms.get(accessCode);
    if (room) {
      const player = room.players.find((p) => p.id === playerId);
      if (player) {
        this.socketIdToPlayerData.delete(player.socketId);
        room.players = room.players.filter((p) => p.id !== playerId);
        if (room.players.length < room.maxPlayers) {
          room.isLocked = false;
        }
      }
    }
  }

  deleteRoom(accessCode: string): void {
    const room = this.rooms.get(accessCode);
    if (room) {
      // Clean up socketIdToPlayerData
      for (const player of room.players) {
        this.socketIdToPlayerData.delete(player.socketId);
      }
      this.rooms.delete(accessCode);
    }
  }

  isOrganizer(accessCode: string, playerId: string): boolean {
    const room = this.rooms.get(accessCode);
    return room ? room.organizerId === playerId : false;
  }

  getPlayerRoomAndIdBySocketId(socketId: string): { accessCode: string; playerId: string } | undefined {
    return this.socketIdToPlayerData.get(socketId);
  }

  getPlayersInRoom(accessCode: string): PlayerData[] {
    const room = this.getRoom(accessCode);
    return room ? room.players : [];
  }
}
