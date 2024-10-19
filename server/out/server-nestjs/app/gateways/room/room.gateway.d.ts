/// <reference types="node" />
import { Character } from '@app/interfaces/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class RoomGateway implements OnGatewayDisconnect {
    private readonly roomService;
    private readonly playerService;
    private readonly adminService;
    private readonly gameViewService;
    private readonly combatService;
    server: Server;
    constructor(roomService: RoomService, playerService: PlayerService, adminService: AdminService, gameViewService: GameViewService, combatService: CombatService);
    handleKickPlayer(client: Socket, data: {
        accessCode: string;
        playerId: string;
    }): void;
    handleCreateRoom(client: Socket, data: {
        maxPlayers: number;
        character: Character;
    }): void;
    handleIsRoomJoinable(client: Socket, accessCode: string): {
        success: boolean;
        reason?: string;
    };
    handleJoinRoom(client: Socket, data: {
        accessCode: string;
        character: Character;
    }): void;
    handleLockRoom(client: Socket, accessCode: string): void;
    handleUnlockRoom(client: Socket, accessCode: string): void;
    handleStartGame(client: Socket, compressedData: Buffer): void;
    roomMessage(client: Socket, data: {
        accessCode: string;
        message: string;
        username: string;
    }): void;
    gameViewInit(client: Socket, data: {
        gameMap: GameMap;
    }): void;
    combatStart(client: Socket, data: {
        playerOne: Character;
        playerTwo: Character;
        playerOnePosition: Coordinate;
        playerTwoPosition: Coordinate;
    }): void;
    playerAttack(client: Socket): void;
    handleDisconnect(client: Socket): void;
}
