import { ServerMessage } from '@app/const/const-message';
import { SPAWN_DECREMENT } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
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
        private readonly turnManagementService: TurnManagementService,
        private readonly combatManagementService: CombatManagementService,
    ) {}
    initializeGameData(client: Socket, accessCode: string, gameMap?: GameMap): void {
        if (gameMap) this.gameDataService.initializeGameData(accessCode, gameMap);
        else client.emit(SocketEvent.GameMapInitialized, this.gameDataService.getGameMap(accessCode));
    }
    initializeGameView(accessCode: string, playerList: Character[]) {
        this.gameDataService.setPlayerList(accessCode, playerList);
        this.assignSpawnPointsToPlayers(accessCode);
    }

    handleDisconnectGameView(client: Socket, accessCode: string, server: Server): void {
        const playerData = this.gameDataService.getPlayerBySocketId(accessCode, client.id);
        if (playerData) {
            const isActivePlayer = this.gameDataService.getActivePlayer(accessCode).id === playerData.id;
            this.playerExit(accessCode, playerData, server);
            if (isActivePlayer) {
                this.turnManagementService.endTurn(server, accessCode);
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
    assignSpawnPointsToPlayers(accessCode: string) {
        const spawnPoints = this.findSpawnPoint(accessCode);
        const playerList = this.gameDataService.getPlayerList(accessCode);
        const shuffledSpawnPoints = spawnPoints.sort(() => Math.random() - SPAWN_DECREMENT);
        playerList.forEach((player, index) => {
            player.position = shuffledSpawnPoints[index];
            player.spawnPosition = shuffledSpawnPoints[index];
        });

        this.removeRemainingSpawnPoint(accessCode, shuffledSpawnPoints.slice(playerList.length));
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
}
