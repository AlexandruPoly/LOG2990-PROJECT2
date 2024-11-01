import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RoomService } from '@app/services/room/room.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TimerManagementService } from '../timer-management/timer-management.service';

@Injectable()
export class TurnManagementService {
    constructor(
        private roomService: RoomService,
        private timerManagementService: TimerManagementService,
    ) {}

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.TurnEnd);
        this.roomService.changePlayerTurn(accessCode);
        this.timerManagementService.startBreakTimer(server);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerManagementService.startTurnTimer(server);

        const currentPlayerSocketId = this.roomService.getCurrentPlayerSocketId(accessCode);

        server.to(currentPlayerSocketId).emit(SocketEvent.TurnStart);
    }
}
