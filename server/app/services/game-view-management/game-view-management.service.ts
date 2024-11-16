import { ServerMessage } from '@app/const/const-message';
import { SPAWN_DECREMENT } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class GameViewManagementService {
    // eslint-disable-next-line max-params
    constructor(
        private readonly gameDataService: GameDataService,
        private readonly turnManagementService: TurnManagementService,
        private readonly combatManagementService: CombatManagementService,
    ) {}
    initializeGameData(client: Socket, accessCode: string, gameMap?: GameMap, maxItems?: number): void {
        if (gameMap) {
            const response = this.getNumberOfExplorableTilesAndDoors(gameMap);
            this.gameDataService.initializeGameData(accessCode, gameMap, response.numberTiles, response.numberDoors, maxItems);
        } else client.emit(SocketEvent.GameMapInitialized, this.gameDataService.getGameMap(accessCode));
    }

    initializeGameView(accessCode: string, playerList: Character[]) {
        this.gameDataService.setPlayerList(accessCode, playerList);
        this.assignSpawnPointsToPlayers(accessCode);
    }

    handleDisconnectGameView(client: Socket, accessCode: string, server: Server): void {
        console.log('handleDisconnectGameView');
        const playerData = this.gameDataService.getPlayerBySocketId(accessCode, client.id);
        const isPostGame = this.gameDataService.getIsPostGame(accessCode);
        if (isPostGame) {
            this.handleDisconnectPostGame(client, accessCode, server);
            return;
        }
        if (playerData) {
            this.combatManagementService.handlePlayerExit(accessCode, playerData, server);
            const didActivePlayerLeft = playerData.id === this.gameDataService.getActivePlayer(accessCode).id;
            this.turnManagementService.endTurn(server, accessCode, didActivePlayerLeft);
            this.playerExit(accessCode, playerData, server);

            const remainingPlayers = this.gameDataService.getPlayerList(accessCode);
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, remainingPlayers);
            if (remainingPlayers && remainingPlayers.length === 1) {
                this.deleteGame(accessCode, server);
            }
        }
    }
    handleDisconnectPostGame(client: Socket, accessCode: string, server: Server): void {
        const playerData = this.gameDataService.getPlayerBySocketId(accessCode, client.id);
        if (playerData) {
            this.playerExit(accessCode, playerData, server);
            const remainingPlayers = this.gameDataService.getPlayerList(accessCode);
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, remainingPlayers);
            if (remainingPlayers && remainingPlayers.length === 0) {
                this.deleteGame(accessCode, server);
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
        server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.GameEndedMessage);
        this.gameDataService.deleteGameData(accessCode);
        this.turnManagementService.deleteTimer(accessCode);
        server.in(accessCode).socketsLeave(accessCode);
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
            player.playerStat.totalTileExplored = new Set<string>([]);
            player.playerStat.totalItemPickup = new Set<string>([]);
            this.gameDataService.getGameStats(accessCode).totalTileExplored.add(this.gameDataService.getTileString(shuffledSpawnPoints[index]));
            player.playerStat.totalTileExplored.add(this.gameDataService.getTileString(shuffledSpawnPoints[index]));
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
    getNumberOfExplorableTilesAndDoors(gameMap: GameMap): { numberTiles: number; numberDoors: number } {
        let numberTiles = 0;
        let numberDoors = 0;
        for (let x = 0; x < gameMap.mapGrid.length; x++) {
            for (let y = 0; y < gameMap.mapGrid[x].length; y++) {
                const tileType = gameMap.mapGrid[x][y].tileType;
                if (tileType === TileType.OpenedDoor || tileType === TileType.ClosedDoor) numberDoors++;
                if (tileType !== TileType.Wall) {
                    numberTiles++;
                }
            }
        }
        return { numberTiles, numberDoors };
    }
}
