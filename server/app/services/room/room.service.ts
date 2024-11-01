import { FIRST_PLAYER_INDEX, MAX_SPEED, MIN_SPEED } from '@app/const/const-values';
import { RoomData } from '@app/interfaces/room-data';
import { Character } from '@common/character';
import { Injectable } from '@nestjs/common';
import { Coordinate } from '@common/coordinate';

@Injectable()
export class RoomService {
    private static readonly minAccessCode = 1000;
    private static readonly maxAccessCode = 9000;
    private rooms: Map<string, RoomData> = new Map();
    private socketIdToPlayerData: Map<string, { accessCode: string; playerId: string; playerName: string }> = new Map();

    createRoomWithAdmin(organizerId: string, maxPlayers: number, player: Character): { room: RoomData; success: boolean } {
        const room = this.createRoom(organizerId, maxPlayers);
        const adminPlayer: Character = { ...player, isAdmin: true };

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
            activePlayerIndex: FIRST_PLAYER_INDEX,
        };
        this.rooms.set(accessCode, room);
        return room;
    }

    getRoom(accessCode: string): RoomData | undefined {
        return this.rooms.get(accessCode);
    }

    getRoomactivePlayerIndex(accessCode: string): number {
        const room = this.getRoom(accessCode);
        return room ? room.activePlayerIndex : -1;
    }

    changePlayerTurn(accessCode: string): void {
        const room = this.getRoom(accessCode);
        if (room) {
            room.activePlayerIndex = (room.activePlayerIndex + 1) % room.players.length;
        }
    }

    getCurrentPlayerSocketId(accessCode: string): Character {
        const room = this.getRoom(accessCode);

        return room.players[room.activePlayerIndex];
    }

    isRoomJoinable(accessCode: string): { success: boolean; reason?: string } {
        const room = this.getRoom(accessCode);
        if (!room) {
            return { success: false, reason: "La salle n'existe pas" };
        }
        if (room.maxPlayers <= room.players.length) {
            room.isLocked = true;
            return { success: false, reason: 'La salle est pleine' };
        }
        if (room.isLocked) {
            return { success: false, reason: 'La salle est vérouillé' };
        }
        const success = this.canAddPlayer(room);
        return { success };
    }

    addPlayerToRoom(accessCode: string, player: Character): boolean {
        const room = this.getRoom(accessCode);
        if (room) {
            player.name = this.generateUniqueName(room, player.name);
            room.players.push(player);
            this.socketIdToPlayerData.set(player.socketId, { accessCode, playerId: player.id, playerName: player.name });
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

    getPlayerRoomAndIdBySocketId(socketId: string): { accessCode: string; playerId: string; playerName: string } | undefined {
        return this.socketIdToPlayerData.get(socketId);
    }

    getPlayersInRoom(accessCode: string): Character[] {
        const room = this.getRoom(accessCode);
        return room ? room.players : [];
    }

    randomizePlayerOrder(room: RoomData, startIndex: number, endIndex: number, speed: number): void {
        const sameSpeedPlayers = room.players.filter((p) => p.speed === speed);
        let randomIndex: number;

        for (let i = startIndex; i < endIndex; i++) {
            randomIndex = Math.floor(Math.random() * sameSpeedPlayers.length);
            room.players[i] = sameSpeedPlayers[randomIndex];
            sameSpeedPlayers.splice(randomIndex, 1);
        }
    }

    determinePlayersTurn(room: RoomData): void {
        room.players.sort((a, b) => b.speed - a.speed);

        const firstHalfStart = 0;
        const secondHalfStart = room.players.findIndex((player) => player.speed === MIN_SPEED);

        this.randomizePlayerOrder(room, firstHalfStart, secondHalfStart, MAX_SPEED);
        this.randomizePlayerOrder(room, secondHalfStart, room.players.length, MIN_SPEED);
    }

    // assignSpawnPointsToPlayers(accessCode: string, spawnPoints: Coordinate[]): void {
    //     const room = this.getRoom(accessCode);
    //     if (room) {
    //         for (let i = 0; i < room.players.length; i++) {
    //             room.players[i].position = spawnPoints[i];
    //             room.players[i].spawnPosition = spawnPoints[i];
    //         }
    //     }
    // }
    private generateUniqueName(room: RoomData, playerName: string): string {
        const existingNames = new Set(room.players.map((player) => player.name));
        let uniqueName = playerName;
        let suffix = 2;

        while (existingNames.has(uniqueName)) {
            uniqueName = `${playerName}-${suffix}`;
            suffix++;
        }

        return uniqueName;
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
