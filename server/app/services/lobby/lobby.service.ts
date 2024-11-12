import { MAX_ACCESS_CODE, MIN_ACCESS_CODE, SPAWN_DECREMENT } from '@app/const/const-values';
import { RoomData } from '@app/interfaces/room-data';
import { Character } from '@common/character';
import { SKIN_LIST } from '@common/const-skins';
import { Coordinate } from '@common/coordinate';
import { Skin } from '@common/skin';
import { Injectable } from '@nestjs/common';

@Injectable()
export class LobbyService {
    private rooms: Map<string, RoomData> = new Map();
    private socketIdToPlayerData: Map<string, { accessCode: string; playerId: string; playerName: string }> = new Map();

    createRoomWithAdmin(organizerId: string, maxPlayers: number, player: Character): { room: RoomData; success: boolean } {
        const room = this.createRoom(organizerId, maxPlayers);
        const adminPlayer: Character = { ...player, isAdmin: true };

        const success = this.addPlayerToRoom(room.accessCode, adminPlayer);
        if (success) this.selectSkin(room.accessCode, adminPlayer.skin, null);
        return { room, success };
    }

    createRoom(organizerId: string, maxPlayers: number): RoomData {
        const accessCode = this.generateUniqueAccessCode();

        const room: RoomData = {
            accessCode,
            organizerId,
            isStarted: false,
            isLocked: false,
            players: [],
            maxPlayers,
            skins: SKIN_LIST,
        };
        this.rooms.set(accessCode, room);
        return room;
    }

    getRoom(accessCode: string): RoomData | undefined {
        return this.rooms.get(accessCode);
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

    selectSkin(accessCode: string, newSkin: Skin, oldSkin: Skin): Skin[] {
        const room = this.getRoom(accessCode);
        if (room && room.skins) {
            room.skins.forEach((skin) => {
                if (skin?.name === oldSkin?.name) {
                    skin.isAvailable = true;
                } else if (skin?.name === newSkin?.name) {
                    skin.isAvailable = false;
                }
            });
            return room.skins;
        }
        return SKIN_LIST;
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

        let startIndex = 0;
        while (startIndex < room.players.length) {
            const currentSpeed = room.players[startIndex].speed;
            let endIndex = startIndex + 1;

            while (endIndex < room.players.length && room.players[endIndex].speed === currentSpeed) {
                endIndex++;
            }

            this.randomizePlayerOrder(room, startIndex, endIndex, currentSpeed);

            startIndex = endIndex;
        }
    }

    assignSpawnPointsToPlayers(accessCode: string, spawnPoints: Coordinate[]): Coordinate[] {
        const room = this.getRoom(accessCode);
        if (room) {
            const shuffledSpawnPoints = spawnPoints.sort(() => Math.random() - SPAWN_DECREMENT);
            room.players.forEach((player, index) => {
                player.position = shuffledSpawnPoints[index];
                player.spawnPosition = shuffledSpawnPoints[index];
            });
            return shuffledSpawnPoints.slice(room.players.length);
        }
        return [];
    }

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

    private generateUniqueAccessCode(): string {
        let code: string;
        do {
            code = Math.floor(MIN_ACCESS_CODE + Math.random() * MAX_ACCESS_CODE).toString();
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
