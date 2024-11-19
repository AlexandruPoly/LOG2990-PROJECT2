import { END_GAME_DURATION, TIME_BETWEEN_TURNS, TURN_DURATION } from '@app/const/const-values';
import { Timer } from '@app/interfaces/timer';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { GameUtils } from '@app/services/game-utils/game-utils.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Server } from 'socket.io';

@Injectable()
export class TurnManagementService {
    constructor(
        private readonly gameDataService: GameDataService,
        private readonly timerService: TimerService,
        private readonly eventEmitter: EventEmitter2,
        private readonly movementService: MovementService,
        private readonly gameUtils: GameUtils,
    ) {}

    startBreak(server: Server, accessCode: string) {
        const timer: Timer = this.timerService.initializeTimer(accessCode, TIME_BETWEEN_TURNS);
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);
        this.resetPlayerInfo(activePlayer);
        this.gameDataService.setActivePlayer(accessCode, activePlayer);
        server.to(accessCode).emit(SocketEvent.StartBreak, activePlayer.id);
        this.timerService.startTimer(accessCode, server, timer, () => this.startTurn(server, accessCode));
    }

    startTurn(server: Server, accessCode: string) {
        const timer: Timer = this.timerService.initializeTimer(accessCode, TURN_DURATION);
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);

        if (activePlayer) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                sentTime: this.gameDataService.getCurrentTime(),
                message: LogMessage.StartTurn,
                userName: activePlayer.name,
            });
            server.to(accessCode).emit(SocketEvent.BreakTimerExpired);
            if (activePlayer.isVirtual) {
                // Virtual player logic
                this.handleVirtualPlayerTurn(server, accessCode, activePlayer);
            } else {
                // Real player logic
                server.to(activePlayer.socketId).emit(SocketEvent.StartTurn);
            }
            this.timerService.startTimer(accessCode, server, timer, () => this.endTurn(server, accessCode));
        }
    }

    startCombatTurn(destination: string | string[], server: Server, accessCode: string, countDown: number, callback: () => void) {
        const timer: Timer = this.timerService.getTimer(accessCode);
        this.timerService.setCountDown(timer, countDown);
        this.timerService.startTimer(destination, server, timer, callback);
    }

    endTurn(server: Server, accessCode: string, didActivePlayerLeft?: boolean) {
        if (!didActivePlayerLeft) {
            const activePlayer = this.gameDataService.getActivePlayer(accessCode);
            server.to(activePlayer.socketId).emit(SocketEvent.EndTurn);
        }
        this.gameDataService.changeActivePlayerIndex(accessCode, 1);
        this.startBreak(server, accessCode);
    }

    pauseTurnTimer(accessCode: string) {
        this.timerService.pauseTimer(this.timerService.getTimer(accessCode));
    }

    resumeTurnTimer(accessCode: string, server: Server) {
        this.timerService.resumeTimer(accessCode, server, this.timerService.getTimer(accessCode), () => this.endTurn(server, accessCode));
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);
        if (activePlayer.isVirtual) {
            this.handleVirtualPlayerTurn(server, accessCode, activePlayer);
        } else {
            server.to(this.gameDataService.getActivePlayer(accessCode).socketId).emit(SocketEvent.ResumeTurn);
        }
    }

    resetPlayerInfo(player: Character) {
        player.movementLeft = player.inventory.includes(ItemType.HoverBoard) && player.inventory.length === 1 ? player.speed * 2 : player.speed;
        player.actionsLeft = 1;
    }
    startEndGameTimer(server: Server, accessCode: string) {
        const timer: Timer = this.timerService.initializeTimer(accessCode, END_GAME_DURATION);
        this.timerService.startTimer(accessCode, server, timer, () => this.endGame(server, accessCode));
    }
    endGame(server: Server, accessCode: string) {
        server.to(accessCode).emit(SocketEvent.EndGameTimerExpired);
    }
    deleteTimer(accessCode: string) {
        this.timerService.deleteTimer(accessCode);
    }

    handleVirtualPlayerTurn(server: Server, accessCode: string, activePlayer: Character) {
        const gameData = this.gameDataService.getGameData(accessCode);
        const possibleActions = this.gameUtils.calculatePossibleActions(this.gameDataService, accessCode, activePlayer);

        this.movementService
            .calculateReachableTilesWithPaths(gameData.gameMap.mapGrid, activePlayer.position, gameData.playerList, activePlayer.movementLeft, false)
            .then((possibleMoves) => {
                this.eventEmitter.emit(SocketEvent.StartTurn, {
                    playerId: activePlayer.id,
                    data: {
                        gameData,
                        possibleActions,
                        possibleMoves,
                    },
                });
            })
            .catch((error) => {
                // erreur console
                // eslint-disable-next-line no-console
                console.error('Error handling virtual player turn:', error);
                this.endTurn(server, accessCode);
            });
    }
}
