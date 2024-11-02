import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class DisconnectionManagerService {
    constructor(
        private readonly lobbyService: LobbyService,
        private readonly lobbyManagementService: LobbyManagementService,
        private readonly gameViewManagementService: GameViewManagementService,
    ) {}

    handleDisconnect(client: Socket, server: Server): void {
        const playerData = this.lobbyService.getPlayerRoomAndIdBySocketId(client.id);
        console.log('playerData', playerData);
        if (playerData) {
            const { accessCode } = playerData;
            const room = this.lobbyService.getRoom(accessCode);

            if (room && room.isStarted) {
                console.log('in game');
                this.gameViewManagementService.handleDisconnectGameView(client, accessCode, server);
            } else {
                console.log('in lobby');
                this.lobbyManagementService.handleDisconnectLobby(client, accessCode, server);
            }
        }
    }
}
