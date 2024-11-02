import { TimeService } from '@app/services/time/time.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { TimerService } from '@app/services/timer/timer.service';
import { GameViewService } from '@app/services/game-view/game-view.service';

@Injectable()
export class TurnManagementService {
    constructor(
        private readonly gameViewService: GameViewService,
        private readonly timerService: TimerService,
        private readonly timeService: TimeService,
    ) {}

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.TurnPassed);
        this.gameViewService.changePlayerTurn(accessCode);
        this.timerService.startBreakTimer(accessCode, server);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerService.startTurnTimer(accessCode, server);
        const currentPlayerSocketId = this.gameViewService.getCurrentPlayerSocketId(accessCode);

        this.gameViewService.resetPlayerMovementLeft(accessCode);

        server.to(currentPlayerSocketId.socketId).emit(SocketEvent.SetActivePlayer);
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.timeService.getCurrentTime(),
            message: LogMessage.SetActivePlayer,
            userName: currentPlayerSocketId.name,
        });
    }
}
