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
export class GameViewService {
    gameData: Map<string, GameData> = new Map();

    constructor(private readonly timerService: TimerService) {}

    initializeGameData(accessCode: string, gameMap: GameMap): void {
        const newGameData: GameData = {
            gameMap,
            playerList: [],
            exitedPlayers: [],
            playerOne: null,
            playerTwo: null,
            turnCounter: 0,
            activePlayerIndex: 0,
            timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
        };
        this.gameData.set(accessCode, newGameData);

        this.timerService.storeTimer(accessCode, newGameData.timer);
    }

    getGameData(accessCode: string): GameData | undefined {
        return this.gameData.get(accessCode);
    }

    setGameData(accessCode: string, gameData: GameData): void {
        this.gameData.set(accessCode, gameData);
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

    setPlayerList(accessCode: string, playerList: Character[]): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerList = playerList;
            this.gameData.set(accessCode, gameData);
        }
    }

    getExitedPlayers(accessCode: string): ExitedPlayers[] | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.exitedPlayers : undefined;
    }

    getIsInCombat(accessCode: string): boolean | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.isInCombat : undefined;
    }

    setIsInCombat(accessCode: string, isInCombat: boolean) {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.isInCombat = isInCombat;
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

    getPlayerOne(accessCode: string): Character | null | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerOne : undefined;
    }

    setPlayerOne(accessCode: string, playerOne: Character | null): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerOne = playerOne;
            this.gameData.set(accessCode, gameData);
        }
    }

    getPlayerTwo(accessCode: string): Character | null | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerTwo : undefined;
    }

    setPlayerTwo(accessCode: string, playerTwo: Character | null): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerTwo = playerTwo;
            this.gameData.set(accessCode, gameData);
        }
    }

    getActivePlayerIndex(accessCode: string): number | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.activePlayerIndex : undefined;
    }

    changePlayerTurn(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.activePlayerIndex = (gameData.activePlayerIndex + 1) % gameData.playerList.length;
            this.gameData.set(accessCode, gameData);
        }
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

    getTurnCounter(accessCode: string): number | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.turnCounter : undefined;
    }

    setTurnCounter(accessCode: string, turnCounter: number): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.turnCounter = turnCounter;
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

    getGameMap(accessCode: string): GameMap | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.gameMap : undefined;
    }
    getGameMapTile(accessCode: string, pos: Coordinate): Tile | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.gameMap.mapGrid[pos.x][pos.y] : undefined;
    }
    removeGameMapTileItem(accessCode: string, pos: Coordinate): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap.mapGrid[pos.x][pos.y].itemType = '';
            this.gameData.set(accessCode, gameData);
        }
    }
    incrementTurnCounter(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.turnCounter++;
            this.gameData.set(accessCode, gameData);
        }
    }
    decrementFleeAttemptPlayer1(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerOne.fleeAttemptRemaining--;
            this.gameData.set(accessCode, gameData);
        }
    }
    decrementFleeAttemptPlayer2(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerTwo.fleeAttemptRemaining--;
            this.gameData.set(accessCode, gameData);
        }
    }
    decrementLifePlayer2(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerTwo.health--;
            this.gameData.set(accessCode, gameData);
        }
    }
    resetPlayerHealth(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerOne.health = gameData.playerOne.maxHealth;
            gameData.playerTwo.health = gameData.playerTwo.maxHealth;
            gameData.playerList = gameData.playerList.map((player) => {
                if (player.id === gameData.playerOne.id) {
                    return gameData.playerOne;
                } else if (player.id === gameData.playerTwo.id) {
                    return gameData.playerTwo;
                }
                return player;
            });
            this.gameData.set(accessCode, gameData);
        }
    }

    resetPlayerMovementLeft(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            for (const player of gameData.playerList) {
                player.movementLeft = player.speed;
            }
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
}
