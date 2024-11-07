import { ServerMessage } from '@app/const/const-message';
import { GameData } from '@app/interfaces/game-data';
import { GameMap } from '@app/interfaces/game-map';
import { Timer } from '@app/interfaces/timer';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
import { ExitedPlayers } from '@common/exited-players';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class GameDataService {
    gameData: Map<string, GameData> = new Map();

    constructor(private readonly timerService: TimerService) {}

    initializeGameData(accessCode: string, gameMap: GameMap): void {
        const newGameData: GameData = {
            gameMap,
            playerList: [],
            exitedPlayers: [],
            playerAttacker: null,
            playerDefender: null,
            activePlayerIndex: 0,
            timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
        };
        this.gameData.set(accessCode, newGameData);

        this.timerService.storeTimer(accessCode, newGameData.timer);
    }

    getGameData(accessCode: string): GameData | undefined {
        return this.gameData.get(accessCode);
    }

    getPlayerById(accessCode: string, playerId: string): Character | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList.find((player) => player.id === playerId) : undefined;
    }

    getPlayerByPosition(accessCode: string, position: Coordinate): Character | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList.find((player) => player.position.x === position.x && player.position.y === position.y) : undefined;
    }

    getPlayerBySocketId(accessCode: string, socketId: string): Character | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList.find((player) => player.socketId === socketId) : undefined;
    }

    getPlayerList(accessCode: string): Character[] | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList : undefined;
    }

    getExitedPlayers(accessCode: string): ExitedPlayers[] | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.exitedPlayers : undefined;
    }

    getIsInCombat(accessCode: string): boolean | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.isInCombat : undefined;
    }

    getPlayerAttacker(accessCode: string): Character | null | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerAttacker : undefined;
    }

    getPlayerDefender(accessCode: string): Character | null | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerDefender : undefined;
    }
    getActivePlayerIndex(accessCode: string): number | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.activePlayerIndex : undefined;
    }

    getTimer(accessCode: string): Timer | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.timer : undefined;
    }

    getActivePlayerId(accessCode: string): string | undefined {
        const gameData = this.gameData.get(accessCode);
        if (
            gameData &&
            gameData.playerList &&
            gameData.playerList.length > 0 &&
            gameData.activePlayerIndex >= 0 &&
            gameData.activePlayerIndex < gameData.playerList.length
        ) {
            return gameData.playerList[gameData.activePlayerIndex].id;
        }
        return undefined;
    }

    getActivePlayer(accessCode: string): Character {
        const gameData = this.gameData.get(accessCode);

        return gameData.playerList[gameData.activePlayerIndex];
    }

    getGameMap(accessCode: string): GameMap | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.gameMap : undefined;
    }
    getGameMapTile(accessCode: string, pos: Coordinate): Tile | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.gameMap.mapGrid[pos.x][pos.y] : undefined;
    }

    setGameData(accessCode: string, gameData: GameData): void {
        this.gameData.set(accessCode, gameData);
    }

    setPlayerList(accessCode: string, playerList: Character[]): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerList = playerList;
            this.gameData.set(accessCode, gameData);
        }
    }
    setIsInCombat(accessCode: string, isInCombat: boolean) {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.isInCombat = isInCombat;
            this.gameData.set(accessCode, gameData);
        }
    }
    setPlayerAttacker(accessCode: string, playerAttacker: Character | null): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerAttacker = playerAttacker;
            this.gameData.set(accessCode, gameData);
        }
    }

    setPlayerDefender(accessCode: string, playerDefender: Character | null): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerDefender = playerDefender;
            this.gameData.set(accessCode, gameData);
        }
    }

    setGameMap(accessCode: string, gameMap: GameMap): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap = gameMap;
            this.gameData.set(accessCode, gameData);
        }
    }

    setGameMapTile(accessCode: string, pos: Coordinate, tile: Tile): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap.mapGrid[pos.x][pos.y] = tile;
            this.gameData.set(accessCode, gameData);
        }
    }

    removeGameMapTileItem(accessCode: string, pos: Coordinate): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap.mapGrid[pos.x][pos.y].itemType = '';
            this.gameData.set(accessCode, gameData);
        }
    }

    playerExit(accessCode: string, player: Character, server: Server): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerList = gameData.playerList.filter((p) => p.id !== player.id);

            gameData.exitedPlayers.push({ id: player.id, name: player.name, gamesWon: player.gamesWon, isAdmin: player.isAdmin });

            server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                playerId: player.id,
                message: ServerMessage.PlayerLeftMessage,
                sentTime: new Date(),
                userName: player.name,
                exitedPlayers: gameData.exitedPlayers,
            });
            this.gameData.set(accessCode, gameData);
        }
    }

    changePlayerTurn(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.activePlayerIndex = (gameData.activePlayerIndex + 1) % gameData.playerList.length;
            this.gameData.set(accessCode, gameData);
        }
    }

    findSpawnPoint(accessCode: string): Coordinate[] {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            const spawnPoint: Coordinate[] = [];
            for (let x = 0; x < gameData.gameMap.mapGrid.length; x++) {
                for (let y = 0; y < gameData.gameMap.mapGrid[x].length; y++) {
                    if (gameData.gameMap.mapGrid[x][y].itemType === ItemType.SpawnPoint) {
                        spawnPoint.push({ x, y });
                    }
                }
            }
            return spawnPoint;
        }
        return [];
    }

    deleteGame(accessCode: string, server: Server): void {
        const gameData = this.gameData.get(accessCode);

        if (gameData) {
            server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.GameEndedMessage);
            server.in(accessCode).socketsLeave(accessCode);
            this.gameData.delete(accessCode);
        }
    }

    removeRemainingSpawnPoint(accessCode: string, spawnPoint: Coordinate[]): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            for (const point of spawnPoint) {
                if (gameData.gameMap.mapGrid[point.x][point.y].itemType === ItemType.SpawnPoint) {
                    gameData.gameMap.mapGrid[point.x][point.y].itemType = '';
                }
            }
            this.gameData.set(accessCode, gameData);
        }
    }

    getCurrentTime(): string {
        const sentTime = new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });
        return sentTime;
    }
}
