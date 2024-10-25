import { Player } from '@app/interfaces/player';
import { AdminService } from '@app/services/admin.service';
import { PlayerService } from '@app/services/player.service';
import { RoomService } from '@app/services/room.service';
import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class RoomGateway implements OnGatewayDisconnect {
    private readonly roomService;
    private readonly playerService;
    private readonly adminService;
    server: Server;
    constructor(roomService: RoomService, playerService: PlayerService, adminService: AdminService);
    handleKickPlayer(client: Socket, data: {
        accessCode: string;
        playerId: string;
    }): void;
    handleCreateRoom(client: Socket, data: {
        maxPlayers: number;
        player: Player;
    }): void;
    handleIsRoomJoinable(client: Socket, accessCode: string): {
        success: boolean;
        reason?: string;
    };
    handleJoinRoom(client: Socket, data: {
        accessCode: string;
        player: Player;
    }): void;
    handleLockRoom(client: Socket, accessCode: string): void;
    handleUnlockRoom(client: Socket, accessCode: string): void;
    handleStartGame(client: Socket, accessCode: string): void;
    roomMessage(client: Socket, data: {
        accessCode: string;
        message: string;
        username: string;
    }): void;
    handleDisconnect(client: Socket): void;
}
