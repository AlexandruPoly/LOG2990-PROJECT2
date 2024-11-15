import { END_GAME_DURATION, TIME_BETWEEN_TURNS, TURN_DURATION } from '@app/const/const-values';
import { Timer } from '@app/interfaces/timer';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { MovementService } from '@app/services/movement/movement.service';
import { GameUtils } from '@app/services/game-utils/game-utils.service';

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

        server.to(accessCode).emit(SocketEvent.LogMessage, {
            sentTime: this.gameDataService.getCurrentTime(),
            message: LogMessage.StartTurn,
            userName: activePlayer.name,
        });
        if (activePlayer.isVirtual) {
            // Virtual player logic
            this.handleVirtualPlayerTurn(server, accessCode, activePlayer, timer);
        } else {
            // Real player logic
            server.to(activePlayer.socketId).emit(SocketEvent.StartTurn);
            server.to(accessCode).emit(SocketEvent.BreakTimerExpired);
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
        const activePlayer = this.gameDataService.getActivePlayer(accessCode);
        this.timerService.resumeTimer(accessCode, server, this.timerService.getTimer(accessCode), () => this.endTurn(server, accessCode));
    
        if (activePlayer.isVirtual) {
            server.to(accessCode).emit(SocketEvent.ResumeTurn, { playerId: activePlayer.id });
    
            const gameData = {
                playerList: this.gameDataService.getPlayerList(accessCode),
                gameMap: this.gameDataService.getGameMap(accessCode),
            };
    
            const possibleActions = this.gameUtils.calculatePossibleActions(this.gameDataService, accessCode, activePlayer);
            this.movementService.calculateReachableTilesWithPaths(
                gameData.gameMap.mapGrid,
                activePlayer.position,
                gameData.playerList,
                activePlayer.movementLeft
            ).then((possibleMoves) => {
                this.eventEmitter.emit(SocketEvent.ResumeTurn, {
                    playerId: activePlayer.id,
                    data: {
                        gameData,
                        possibleActions,
                        possibleMoves,
                    },
                });
            });
        } else {
            server.to(activePlayer.socketId).emit(SocketEvent.ResumeTurn);
        }
    }
    
    resetPlayerInfo(player: Character) {
        player.movementLeft = player.speed;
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

    handleVirtualPlayerTurn(server: Server, accessCode: string, activePlayer: Character, timer: Timer) {
        const gameMap = this.gameDataService.getGameMap(accessCode);
        const playerList = this.gameDataService.getPlayerList(accessCode);
    
        const possibleActions = this.gameUtils.calculatePossibleActions(this.gameDataService, accessCode, activePlayer);
    
        this.movementService.calculateReachableTilesWithPaths(gameMap.mapGrid, activePlayer.position, playerList, activePlayer.movementLeft)
            .then((possibleMoves) => {
                server.to(accessCode).emit(SocketEvent.PossibleActions, {
                    actionTab: possibleActions,
                    possibleMoves: possibleMoves,
                });
    
                this.eventEmitter.emit(SocketEvent.StartTurn, {
                    playerId: activePlayer.id,
                    data: {
                        gameData: {
                            playerList: playerList,
                            gameMap: gameMap,
                        },
                        possibleActions: possibleActions,
                        possibleMoves: possibleMoves,
                    },
                });
    
                this.timerService.startTimer(accessCode, server, timer, () => this.endTurn(server, accessCode));
            })
            .catch((error) => {
                console.error('Error handling virtual player turn:', error);
                this.endTurn(server, accessCode);
            });
    }
    
}
