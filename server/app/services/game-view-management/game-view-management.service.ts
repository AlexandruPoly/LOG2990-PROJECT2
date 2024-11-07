import { FALL_ON_ICE_CHANCE, MOVEMENT_INTERVAL, PERCENT } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class GameViewManagementService {
    // eslint-disable-next-line max-params
    constructor(
        private readonly actionService: ActionService,
        private readonly gameViewService: GameViewService,
        private readonly movementService: MovementService,
        private readonly timeService: TimeService,
        private readonly timerService: TimerService,
        private readonly turnManagementService: TurnManagementService,
        private readonly combatManagementService: CombatManagementService,
    ) {}

    initializeGameData(client: Socket, accessCode: string, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.initializeGameData(accessCode, gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap(accessCode);
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }

    getPlayerList(accessCode: string, server: Server) {
        const players = this.gameViewService.getPlayerList(accessCode);
        server.to(accessCode).emit(SocketEvent.PlayerList, players);
    }

    async getPossibleMoves(client: Socket, accessCode: string, server: Server, characterId: string, isAction: boolean) {
        const actionTab = this.actionService.isActionPossible(accessCode);
        const movementLeft = this.gameViewService.getPlayerById(accessCode, characterId).movementLeft;

        let possibleMoves = [];

        if (movementLeft > 0) {
            possibleMoves = await this.movementService.calculateReachableTilesWithPaths(
                this.gameViewService.getGameMap(accessCode).mapGrid,
                this.gameViewService.getPlayerById(accessCode, characterId).position,
                this.gameViewService.getPlayerList(accessCode),
                movementLeft,
            );
        }

        if (
            this.verifyPlayerCanContinueTurn(client, accessCode, server, {
                actionTab,
                possibleMoves,
                characterName: this.gameViewService.getPlayerById(accessCode, characterId).name,
                isAction,
            })
        ) {
            return;
        }

        client.emit(SocketEvent.possibleActions, actionTab);
        client.emit(SocketEvent.GetPossibleMoves, possibleMoves);
    }

    async setPlayerMove(client: Socket, server: Server, accessCode: string, characterId: string, destination: Coordinate) {
        this.gameViewService.getTimer(accessCode);

        const possibleMoves = await this.movementService.calculateReachableTilesWithPaths(
            this.gameViewService.getGameMap(accessCode).mapGrid,
            this.gameViewService.getPlayerById(accessCode, characterId).position,
            this.gameViewService.getPlayerList(accessCode),
            this.gameViewService.getPlayerById(accessCode, characterId).speed,
        );

        let reachableTileInfo: ReachableTileInfo;
        const characterName = this.gameViewService.getPlayerById(accessCode, characterId).name;
        const gameMap = this.gameViewService.getGameMap(accessCode);
        possibleMoves.forEach((element) => {
            if (element.coordinate.x === destination.x && element.coordinate.y === destination.y) {
                reachableTileInfo = element;
            }
        });

        if (!reachableTileInfo) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: characterName,
                message: LogMessage.InvalidMove,
                sentTime: this.timeService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            server.to(accessCode).emit(SocketEvent.PlayerMoved);
            return;
        }

        // this.timerService.pauseTurnTimer(accessCode);
        for (let i = 1; i < reachableTileInfo.path.length; i++) {
            await new Promise((resolve) => setTimeout(resolve, MOVEMENT_INTERVAL));
            this.gameViewService.getPlayerById(accessCode, characterId).position = reachableTileInfo.path[i];

            const tileCost = this.movementService.getMovementCostForTileType(
                gameMap.mapGrid[reachableTileInfo.path[i].x][reachableTileInfo.path[i].y],
            );

            if (tileCost === 0) {
                if (this.fallOnIce(client, accessCode, server, characterName)) {
                    return;
                }
            }

            this.gameViewService.getPlayerById(accessCode, characterId).movementLeft =
                this.gameViewService.getPlayerById(accessCode, characterId).movementLeft - tileCost;
            this.getPlayerList(accessCode, server);
        }
        // this.timerService.resumeTimer(accessCode, server);
        server.to(accessCode).emit(SocketEvent.PlayerMoved);
    }

    verifyPlayerCanContinueTurn(
        client: Socket,
        accessCode: string,
        server: Server,
        data: { actionTab: Coordinate[]; possibleMoves: ReachableTileInfo[]; characterName: string; isAction: boolean },
    ): boolean {
        if ((data.actionTab.length === 0 || !data.isAction) && data.possibleMoves.length <= 1) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: data.characterName,
                message: LogMessage.NoActionPossible,
                sentTime: this.timeService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            this.turnManagementService.handleEndTurn(client, server, accessCode);
            return true;
        }
        return false;
    }

    handleDisconnectGameView(client: Socket, accessCode: string, server: Server): void {
        const playerData = this.gameViewService.getPlayerBySocketId(accessCode, client.id);
        if (playerData) {
            const isActivePlayer = this.gameViewService.getActivePlayerId(accessCode) === playerData.id;
            this.gameViewService.playerExit(accessCode, playerData, server);
            if (isActivePlayer) {
                this.turnManagementService.handleEndTurn(client, server, accessCode);
            }
            this.combatManagementService.handlePlayerExit(accessCode, playerData, server, isActivePlayer);

            const remainingPlayers = this.gameViewService.getPlayerList(accessCode);
            if (remainingPlayers && remainingPlayers.length === 1) {
                this.gameViewService.deleteGame(accessCode, server);
            } else {
                server.to(accessCode).emit(SocketEvent.PlayerList, remainingPlayers);
            }
        }
    }

    private fallOnIce(client: Socket, accessCode: string, server: Server, characterName: string): boolean {
        if (Math.floor(PERCENT * Math.random()) < FALL_ON_ICE_CHANCE) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: characterName,
                message: LogMessage.FailOnIce,
                sentTime: this.timeService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            this.turnManagementService.handleEndTurn(client, server, accessCode);
            return true;
        }
        return false;
    }
}
