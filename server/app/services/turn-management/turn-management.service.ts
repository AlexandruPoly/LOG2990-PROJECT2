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

    handleStartBreak(client: Socket, server: Server, accessCode: string) {
        this.gameViewService.resetPlayerMovementLeft(accessCode);
        const activePlayerId = this.gameViewService.getActivePlayerId(accessCode);
        server.to(accessCode).emit(SocketEvent.SetActivePlayer, { activePlayerId, isTurn: false });
        this.timerService.startBreakTimer(accessCode, server);
    }

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        this.gameViewService.resetPlayerMovementLeft(accessCode);
        client.emit(SocketEvent.EndTurn);
        this.gameViewService.changePlayerTurn(accessCode);
        this.handleStartBreak(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerService.startTurnTimer(accessCode, server);
        const activePlayer = this.gameViewService.getActivePlayer(accessCode);

        this.gameViewService.resetPlayerMovementLeft(accessCode);
        const actionTab = this.actionService.isActionPossible(accessCode);

        client.emit(SocketEvent.possibleActions, actionTab);
        server.to(accessCode).emit(SocketEvent.SetActivePlayer, { activePlayerId: activePlayer.id, isTurn: true });
        server.to(accessCode).emit(SocketEvent.StartTurn);
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.timeService.getCurrentTime(),
            message: LogMessage.StartTurn,
            userName: activePlayer.name,
        });
    }
}
