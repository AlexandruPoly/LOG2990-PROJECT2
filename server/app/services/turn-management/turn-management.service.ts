import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameViewService } from '@app/services/game-view/game-view.service';

@Injectable()
export class TurnManagementService {
    constructor(
        private readonly roomService: RoomService,
        private readonly timerManagementService: TimerManagementService,
        private readonly timeService: TimeService,
        private readonly gameViewService: GameViewService,
    ) {}

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.TurnEnd);
        this.roomService.changePlayerTurn(accessCode);
        this.handleStartTurn(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerManagementService.startTurnTimer(accessCode, server);
        const currentPlayerSocketId = this.roomService.getCurrentPlayerSocketId(accessCode);

        this.gameViewService.resetPlayerMovementLeft(accessCode);

        server.to(currentPlayerSocketId.socketId).emit(SocketEvent.TurnStart);
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.timeService.getCurrentTime(),
            message: LogMessage.TurnStart,
            userName: currentPlayerSocketId.name,
        });
    }
}
