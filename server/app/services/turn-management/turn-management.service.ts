import { ActionService } from '@app/services/action/action.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class TurnManagementService {
    constructor(
        private readonly gameViewService: GameViewService,
        private readonly timerService: TimerService,
        private readonly timeService: TimeService,
        private readonly actionService: ActionService,
    ) {}

    // handleStartBreak(client: Socket, server: Server, accessCode: string) {
    //     this.timerService.startBreakTimer(accessCode, server);
    //     const activePlayerId = this.gameViewService.getActivePlayerId(accessCode);
    //     const currentPlayerSocketId = this.gameViewService.getCurrentPlayerSocketId(accessCode);

    //     this.gameViewService.resetPlayerMovementLeft(accessCode);

    //     server.to(accessCode).emit(SocketEvent.StartBreak, activePlayerId);
    // }

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.TurnPassed);
        this.gameViewService.changePlayerTurn(accessCode);
        this.timerService.startBreakTimer(accessCode, server);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerService.startTurnTimer(accessCode, server);
        const currentPlayerSocketId = this.gameViewService.getCurrentPlayerSocketId(accessCode);
        const activePlayerId = this.gameViewService.getActivePlayerId(accessCode);

        this.gameViewService.resetPlayerMovementLeft(accessCode);
        const actionTab = this.actionService.isActionPossible(accessCode);

        client.emit(SocketEvent.possibleActions, actionTab);
        server.to(accessCode).emit(SocketEvent.SetActivePlayer, activePlayerId);
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.timeService.getCurrentTime(),
            message: LogMessage.SetActivePlayer,
            userName: currentPlayerSocketId.name,
        });
    }
}
