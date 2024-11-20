import { GameData } from '@app/interfaces/game-data';
import { GameMap } from '@app/interfaces/game-map';
import { EMPTY_GAME_STATS } from '@app/mocks/mock-games';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { GameStats } from '@common/game-stats';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GameDataService {
    gameData: Map<string, GameData> = new Map();

    constructor(private readonly timerService: TimerService) {}

    initializeGameData(accessCode: string, gameMap: GameMap, numberTiles: number, numberDoors: number, maxItems: number): void {
        const newGameData: GameData = {
            gameMap,
            playerList: [],
            exitedPlayers: [],
            playerAttacker: null,
            playerDefender: null,
            activePlayerIndex: 0,
            isDebugEnabled: false,
            isPostGame: false,
            gameStats: { ...EMPTY_GAME_STATS },
        };
        newGameData.gameStats.totalDoorChanged = [];
        newGameData.gameStats.flagPickedUpBy = [];
        newGameData.gameStats.totalTileExplored = [];
        newGameData.gameStats.totalTile = numberTiles;
        newGameData.gameStats.totalDoor = numberDoors;
        newGameData.gameStats.totalItem = maxItems;

        this.gameData.set(accessCode, newGameData);

        this.timerService.storeTimer(accessCode, { countDown: 0, timeStamp: 0, interval: null });
    }
    getGameStats(accessCode: string): GameStats | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? this.gameData.get(accessCode).gameStats : undefined;
    }

    getDebugState(accessCode: string): boolean {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.isDebugEnabled : false;
    }

    setDebugState(accessCode: string, isDebugEnabled: boolean): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.isDebugEnabled = isDebugEnabled;
            this.gameData.set(accessCode, gameData);
        }
    }
    
    getGameData(accessCode: string): GameData | undefined {
        return this.gameData.get(accessCode);
    }

    getPlayerById(accessCode: string, playerId: string): Character | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList.find((player) => player.id === playerId) : undefined;
    }

    getPlayerBySocketId(accessCode: string, socketId: string): Character | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList.find((player) => player.socketId === socketId) : undefined;
    }

    getPlayerList(accessCode: string): Character[] | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.playerList : undefined;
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

    getActivePlayer(accessCode: string): Character {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            return gameData.playerList[gameData.activePlayerIndex];
        }
    }

    getGameMap(accessCode: string): GameMap | undefined {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.gameMap : undefined;
    }

    getGameMapTile(accessCode: string, pos: Coordinate): Tile | undefined {
        const gameData = this.gameData.get(accessCode);
        if (!gameData || pos.x < 0 || pos.y < 0 || pos.x >= gameData.gameMap.mapGrid.length || pos.y >= gameData.gameMap.mapGrid[0].length) {
            return undefined;
        }
        return gameData.gameMap.mapGrid[pos.x][pos.y];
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

    getPlayerExited(accessCode: string): Character[] {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.exitedPlayers : [];
    }

    setActivePlayer(accessCode: string, activePlayer: Character): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerList[gameData.activePlayerIndex] = activePlayer;
            this.gameData.set(accessCode, gameData);
        }
    }

    setPlayerList(accessCode: string, playerList: Character[]): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.playerList = playerList;
            this.gameData.set(accessCode, gameData);
        }
    }
    getIsPostGame(accessCode: string): boolean {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.isPostGame : false;
    }
    setIsPostGame(accessCode: string, isPostGame: boolean): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.isPostGame = isPostGame;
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
    getTileString(pos: Coordinate): string {
        return pos.x + ',' + pos.y;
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

    setGameMapTile(accessCode: string, pos: Coordinate, tile: Tile): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap.mapGrid[pos.x][pos.y] = tile;
            this.gameData.set(accessCode, gameData);
        }
    }

    changeActivePlayerIndex(accessCode: string, add: number): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.activePlayerIndex = (gameData.activePlayerIndex + add) % gameData.playerList.length;
            this.gameData.set(accessCode, gameData);
        }
    }

    getActivePlayerIndex(accessCode: string): number {
        const gameData = this.gameData.get(accessCode);
        return gameData ? gameData.activePlayerIndex : -1;
    }
    setGameMap(accessCode: string, gameMap: GameMap): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.gameMap = gameMap;
            this.gameData.set(accessCode, gameData);
        }
    }

    addPlayerExited(accessCode: string, character: Character): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            gameData.exitedPlayers.push(character);
            this.gameData.set(accessCode, gameData);
        }
    }

    deleteGameData(accessCode: string): void {
        const gameData = this.gameData.get(accessCode);
        if (gameData) {
            this.gameData.delete(accessCode);
        }
    }
}
