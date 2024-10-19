import { Character } from '@app/interfaces/character';
import { RoomData } from '@app/interfaces/room-data';
export declare class RoomService {
    private static readonly minAccessCode;
    private static readonly maxAccessCode;
    private rooms;
    private socketIdToPlayerData;
    createRoomWithAdmin(organizerId: string, maxPlayers: number, player: Character): {
        room: RoomData;
        success: boolean;
    };
    createRoom(organizerId: string, maxPlayers: number): RoomData;
    getRoom(accessCode: string): RoomData | undefined;
    isRoomJoinable(accessCode: string): {
        success: boolean;
        reason?: string;
    };
    addPlayerToRoom(accessCode: string, player: Character): boolean;
    removePlayerFromRoom(accessCode: string, playerId: string): void;
    getPlayerIdBySocketId(socketId: string): string | null;
    deleteRoom(accessCode: string): void;
    isOrganizer(accessCode: string, playerId: string): boolean;
    getPlayerRoomAndIdBySocketId(socketId: string): {
        accessCode: string;
        playerId: string;
    } | undefined;
    getPlayersInRoom(accessCode: string): Character[];
    private autoUnlockRoomIfNeeded;
    private generateUniqueAccessCode;
    private canAddPlayer;
    private getSocketIdByPlayerId;
}
