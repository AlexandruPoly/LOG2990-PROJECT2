import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RoomService } from '@app/services/room/room.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TimeService } from '@app/services/time/time.service';
import { LogMessage } from '@common/cons-log';

@Injectable()
export class TurnManagementService {
    constructor(
        private roomService: RoomService,
        private timerService: TimerService,
        private readonly timeService: TimeService,
    ) {}

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.TurnEnd);
        this.roomService.changePlayerTurn(accessCode);
        this.handleStartTurn(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerService.startTurnTimer(server);
        const currentPlayerSocketId = this.roomService.getCurrentPlayerSocketId(accessCode);
        server.to(currentPlayerSocketId.socketId).emit(SocketEvent.TurnStart);
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.timeService.getCurrentTime(),
            message: LogMessage.TurnStart,
            userName: currentPlayerSocketId.name,
        });
    }
}
