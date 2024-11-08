import { ServerMessage } from '@app/const/const-message';
import { FALL_ON_ICE_CHANCE, MOVEMENT_INTERVAL, PERCENT } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';

@Injectable()
export class GameViewManagementService {
    // eslint-disable-next-line max-params
    constructor(
        private readonly actionService: ActionService,
        private readonly gameDataService: GameDataService,
        private readonly movementService: MovementService,
        private readonly timerService: TimerService,
        private readonly turnManagementService: TurnManagementService,
        private readonly combatManagementService: CombatManagementService,
    ) {}

    initializeGameData(client: Socket, accessCode: string, gameMap: GameMap) {
        if (gameMap) {
            this.gameDataService.initializeGameData(accessCode, gameMap);
        }
        const gameMapConst = this.gameDataService.getGameMap(accessCode);
        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }

    emitPlayerList(accessCode: string, server: Server) {
        const characterList = this.gameDataService.getPlayerList(accessCode);
        server.to(accessCode).emit(SocketEvent.UpdatePlayerList, characterList);
    }

    async emitPossibleMoves(client: Socket, accessCode: string, server: Server, characterId: string, isAction: boolean) {
        const actionTab = this.actionService.isActionPossible(accessCode);
        const player = this.gameDataService.getPlayerById(accessCode, characterId);

        let possibleMoves = [];

        if (player.movementLeft > 0) {
            possibleMoves = await this.movementService.calculateReachableTilesWithPaths(
                this.gameDataService.getGameMap(accessCode).mapGrid,
                player.position,
                this.gameDataService.getPlayerList(accessCode),
                player.movementLeft,
            );
        }

        if (
            this.verifyPlayerCanContinueTurn(client, accessCode, server, {
                actionTab,
                possibleMoves,
                characterName: player.name,
                isAction,
            })
        ) {
            return;
        }

        client.emit(SocketEvent.possibleActions, actionTab);
        client.emit(SocketEvent.GetPossibleMoves, possibleMoves);
    }

    async handlePlayerMoved(client: Socket, server: Server, accessCode: string, characterId: string, destination: Coordinate) {
        const player = this.gameDataService.getPlayerById(accessCode, characterId);

        const possibleMoves = await this.movementService.calculateReachableTilesWithPaths(
            this.gameDataService.getGameMap(accessCode).mapGrid,
            player.position,
            this.gameDataService.getPlayerList(accessCode),
            player.speed,
        );

        let reachableTileInfo: ReachableTileInfo;
        const characterName = player.name;
        const gameMap = this.gameDataService.getGameMap(accessCode);
        possibleMoves.forEach((element) => {
            if (element.coordinate.x === destination.x && element.coordinate.y === destination.y) {
                reachableTileInfo = element;
            }
        });

        if (!reachableTileInfo) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: characterName,
                message: LogMessage.InvalidMove,
                sentTime: this.gameDataService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            server.to(accessCode).emit(SocketEvent.PlayerMoved);
            return;
        }

        // this.timerService.pauseTurnTimer(accessCode);
        for (let i = 1; i < reachableTileInfo.path.length; i++) {
            await new Promise((resolve) => setTimeout(resolve, MOVEMENT_INTERVAL));
            player.position = reachableTileInfo.path[i];

            const tileCost = this.movementService.getMovementCostForTileType(
                gameMap.mapGrid[reachableTileInfo.path[i].x][reachableTileInfo.path[i].y],
            );

            if (tileCost === 0) {
                if (this.fallOnIce(client, accessCode, server, characterName)) {
                    return;
                }
            }

            player.movementLeft = player.movementLeft - tileCost;
            this.emitPlayerList(accessCode, server);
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
                sentTime: this.gameDataService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            this.turnManagementService.handleEndTurn(client, server, accessCode);
            return true;
        }
        return false;
    }

    handleDisconnectGameView(client: Socket, accessCode: string, server: Server): void {
        const playerData = this.gameDataService.getPlayerBySocketId(accessCode, client.id);
        if (playerData) {
            const isActivePlayer = this.gameDataService.getActivePlayer(accessCode).id === playerData.id;
            this.playerExit(accessCode, playerData, server);
            if (isActivePlayer) {
                this.turnManagementService.handleEndTurn(client, server, accessCode);
            }
            this.combatManagementService.handlePlayerExit(accessCode, playerData, server, isActivePlayer);

            const remainingPlayers = this.gameDataService.getPlayerList(accessCode);
            if (remainingPlayers && remainingPlayers.length === 1) {
                this.deleteGame(accessCode, server);
            } else {
                server.to(accessCode).emit(SocketEvent.UpdatePlayerList, remainingPlayers);
            }
        }
    }

    playerExit(accessCode: string, player: Character, server: Server): void {
        const playerList = this.gameDataService.getPlayerList(accessCode);
        if (playerList) {
            this.gameDataService.setPlayerList(
                accessCode,
                playerList.filter((p) => p.id !== player.id),
            );

            this.gameDataService.addPlayerExited(accessCode, player);
            server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                playerId: player.id,
                message: ServerMessage.PlayerLeftMessage,
                sentTime: new Date(),
                userName: player.name,
                exitedPlayers: this.gameDataService.getPlayerExited(accessCode),
            });
        }
    }

    deleteGame(accessCode: string, server: Server): void {
        server.in(accessCode).socketsLeave(accessCode);
        this.gameDataService.deleteGameData(accessCode);
        server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.GameEndedMessage);
    }

    findSpawnPoint(accessCode: string): Coordinate[] {
        const spawnPoint: Coordinate[] = [];
        const gameMap = this.gameDataService.getGameMap(accessCode);
        for (let x = 0; x < gameMap.mapGrid.length; x++) {
            for (let y = 0; y < gameMap.mapGrid[x].length; y++) {
                if (gameMap.mapGrid[x][y].itemType === ItemType.SpawnPoint) {
                    spawnPoint.push({ x, y });
                }
            }
        }
        return spawnPoint;
    }

    removeRemainingSpawnPoint(accessCode: string, spawnPoint: Coordinate[]): void {
        const gameMap = this.gameDataService.getGameMap(accessCode);

        for (const point of spawnPoint) {
            if (gameMap.mapGrid[point.x][point.y].itemType === ItemType.SpawnPoint) {
                gameMap.mapGrid[point.x][point.y].itemType = '';
            }
        }
        this.gameDataService.setGameMap(accessCode, gameMap);
    }

    private fallOnIce(client: Socket, accessCode: string, server: Server, characterName: string): boolean {
        if (Math.floor(PERCENT * Math.random()) < FALL_ON_ICE_CHANCE) {
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: characterName,
                message: LogMessage.FailOnIce,
                sentTime: this.gameDataService.getCurrentTime(),
                is2PlayersToShow: true,
            });
            this.turnManagementService.handleEndTurn(client, server, accessCode);
            return true;
        }
        return false;
    }
}
