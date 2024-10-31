import { ServerMessage } from '@app/const/const-message';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Socket, Server } from 'socket.io';

@Injectable()
export class SocketDisconnectManagementService {
    constructor(
        private readonly roomService: RoomService,
        private readonly playerService: PlayerService,
        private readonly timeService: TimeService,
    ) {}

    handleDisconnect(client: Socket, server: Server) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId, playerName } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            if (roomDeleted) {
                server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.AdminLeftMessage);
                server.in(accessCode).socketsLeave(accessCode);
            } else {
                server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                    playerId,
                    message: ServerMessage.PlayerLeftMessage,
                    sentTime: this.timeService.getCurrentTime(),
                    userName: playerName,
                });
            }
        }
    }
}
