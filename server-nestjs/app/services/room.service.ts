import { Injectable } from '@nestjs/common';
import { Player } from '@app/interfaces/player';
import { RoomData } from '@app/interfaces/room-data';

@Injectable()
export class RoomService {
    private static readonly minAccessCode = 1000;
    private static readonly maxAccessCode = 9000;
    private rooms: Map<string, RoomData> = new Map();
    private socketIdToPlayerData: Map<string, { accessCode: string; playerId: string }> = new Map();

    createRoomWithAdmin(organizerId: string, maxPlayers: number, player: Player): { room: RoomData; success: boolean } {
        
        const room = this.createRoom(organizerId, maxPlayers);
        const adminPlayer: Player = { ...player, isAdmin: true };

        const success = this.addPlayerToRoom(room.accessCode, adminPlayer);
        return { room, success };
    }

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

    getRoom(accessCode: string): RoomData | undefined {
        return this.rooms.get(accessCode);
    }

    joinRoom(accessCode: string, player: Player): { success: boolean; reason?: string } {
        const room = this.getRoom(accessCode);
        if (!room) {
            return { success: false, reason: "La salle n'existe pas" };
        }

        if (room.isLocked) {
            return { success: false, reason: 'La salle est vérouillé' };
        }

        if (room.maxPlayers <= room.players.length) {
            room.isLocked = true;
            return { success: false, reason: 'La salle est pleine' };
        }

        const success = this.addPlayerToRoom(accessCode, player);
        return { success };
    }

    addPlayerToRoom(accessCode: string, player: Player): boolean {
        const room = this.rooms.get(accessCode);
        if (room && this.canAddPlayer(room)) {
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
        const room = this.getRoom(accessCode);
        if (room) {
            room.players = room.players.filter((p) => p.id !== playerId);
            const playerSocketId = this.getSocketIdByPlayerId(playerId);
            this.socketIdToPlayerData.delete(playerSocketId);
            this.autoUnlockRoomIfNeeded(room);
        }
    }

    getPlayerIdBySocketId(socketId: string): string | null {
        const playerData = this.getPlayerRoomAndIdBySocketId(socketId);
        return playerData ? playerData.playerId : null;
    }

    deleteRoom(accessCode: string): void {
        const room = this.rooms.get(accessCode);
        if (room) {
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

    getPlayersInRoom(accessCode: string): Player[] {
        const room = this.getRoom(accessCode);
        return room ? room.players : [];
    }

    private autoUnlockRoomIfNeeded(room: RoomData): void {
        if (room.players.length < room.maxPlayers) {
            room.isLocked = false;
        }
    }

    private generateUniqueAccessCode(): string {
        let code: string;
        do {
            code = Math.floor(RoomService.minAccessCode + Math.random() * RoomService.maxAccessCode).toString();
        } while (this.rooms.has(code));
        return code;
    }

    private canAddPlayer(room: RoomData): boolean {
        return !room.isLocked && room.players.length < room.maxPlayers;
    }

    private getSocketIdByPlayerId(playerId: string): string {
        for (const [socketId, playerData] of this.socketIdToPlayerData.entries()) {
            if (playerData.playerId === playerId) {
                return socketId;
            }
        }
        return '';
    }
}
