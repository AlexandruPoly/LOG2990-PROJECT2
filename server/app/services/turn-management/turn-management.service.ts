import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RoomService } from '@app/services/room/room.service';
import { TimerService } from '@app/services/timer/timer.service';

@Injectable()
export class TurnManagementService {
    constructor(
        private roomService: RoomService,
        private timerService: TimerService,
    ) {}

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.turnEnd);
        this.roomService.changePlayerTurn(accessCode);
        this.handleStartTurn(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        const players = this.roomService.getPlayersInRoom(accessCode);

        const currentPlayerIndex = this.roomService.getRoomCurrentPlayerIndex(accessCode);
        const currentPlayerSocket = players[currentPlayerIndex].socketId;

        server.to(currentPlayerSocket).emit(SocketEvent.turnStart);
        this.timerService.startTurnTimer(server);
    }
}
