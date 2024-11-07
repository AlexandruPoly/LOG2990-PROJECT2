import { ActionService } from '@app/services/action/action.service';
import { TimerService } from '@app/services/timer/timer.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';

@Injectable()
export class TurnManagementService {
    constructor(
        private readonly gameDataService: GameDataService,
        private readonly timerService: TimerService,
        private readonly actionService: ActionService,
    ) {}

    handleStartBreak(client: Socket, server: Server, accessCode: string) {
        this.gameDataService.resetPlayerMovementLeft(accessCode);
        const activePlayerId = this.gameDataService.getActivePlayerId(accessCode);
        server.to(accessCode).emit(SocketEvent.SetActivePlayer, { activePlayerId, isBetweenTurns: true });
        this.timerService.startBreakTimer(accessCode, server);
    }

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        client.emit(SocketEvent.EndTurn);
        this.gameDataService.changePlayerTurn(accessCode);
        this.handleStartBreak(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        this.timerService.startTurnTimer(accessCode, server);
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);

        if (activePlayer) {
            const actionTab = this.actionService.isActionPossible(accessCode);
            client.emit(SocketEvent.possibleActions, actionTab);
            server.to(accessCode).emit(SocketEvent.StartTurn, false);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                sentTime: this.gameDataService.getCurrentTime(),
                message: LogMessage.StartTurn,
                userName: activePlayer.name,
            });
        }
    }

    private resetPlayerTurn(accessCode: string) {}
}
