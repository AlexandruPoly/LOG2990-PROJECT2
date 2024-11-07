import { TIME_BETWEEN_TURNS, TURN_DURATION } from '@app/const/const-values';
import { Timer } from '@app/interfaces/timer';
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

    async startBreak(server: Server, accessCode: string) {
        const timer : Timer = this.timerService.initializeTimer(accessCode, TIME_BETWEEN_TURNS);
        const activePlayer = this.gameViewService.getActivePlayer(accessCode);
        let hasBreakEnded = false;

        server.to(accessCode).emit(SocketEvent.StartBreak, activePlayer.id);

        await this.timerService.startTimer(accessCode, server, timer); 

        this.startTurn(server, accessCode, timer);
    }

    async startTurn(server: Server, accessCode: string, timer: Timer) {
        this.timerService.setCountDown(timer, TURN_DURATION);

        server.to(accessCode).emit(SocketEvent.StartTurn);
            
        await this.timerService.startTimer(accessCode, server, timer);
        
        console.log('Turn ended');
        this.endTurn(server, accessCode);
    }

    endTurn(server: Server, accessCode: string) {
        this.timerService.stopTimer(this.timerService.getTimer(accessCode));

        const activePlayer = this.gameViewService.getActivePlayer(accessCode);
        
        this.gameViewService.resetPlayerMovementLeft(accessCode);
        server.to(activePlayer.socketId).emit(SocketEvent.EndTurn);
        this.gameViewService.changePlayerTurn(accessCode);
        this.startBreak(server, accessCode);
    }

    handleStartBreak(client: Socket, server: Server, accessCode: string) {
        this.gameViewService.resetPlayerMovementLeft(accessCode);
        const activePlayerId = this.gameViewService.getActivePlayerId(accessCode);
        server.to(accessCode).emit(SocketEvent.SetActivePlayer, { activePlayerId, isBetweenTurns: true });
        //this.timerService.startBreakTimer(accessCode, server);
    }

    handleEndTurn(client: Socket, server: Server, accessCode: string) {
        this.gameViewService.resetPlayerMovementLeft(accessCode);
        client.emit(SocketEvent.EndTurn);
        this.gameViewService.changePlayerTurn(accessCode);
        this.handleStartBreak(client, server, accessCode);
    }

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        // this.timerService.startTurnTimer(accessCode, server);
        const activePlayer = this.gameViewService.getActivePlayer(accessCode);

        this.gameViewService.resetPlayerMovementLeft(accessCode);

        if (activePlayer) {
            const actionTab = this.actionService.isActionPossible(accessCode);
            client.emit(SocketEvent.possibleActions, actionTab);
            server.to(accessCode).emit(SocketEvent.StartTurn, false);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                sentTime: this.timeService.getCurrentTime(),
                message: LogMessage.StartTurn,
                userName: activePlayer.name,
            });
        }
    }
}
