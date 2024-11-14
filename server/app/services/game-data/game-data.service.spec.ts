/* eslint-disable max-lines */
// On a désactivé la règle max-lines pour ce fichier car il contient des tests sur des methodes getter/setter sans logique. On a implémenté pour avoir
// une couverture de code à 100%.
import { MOCK_CHARACTER_1, MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MOCK_GAME_DATA_1, MOCK_GAME_MAP_1 } from '@app/mocks/mock-games';
import { TimerService } from '@app/services/timer/timer.service';
import { Coordinate } from '@common/coordinate';
import { Tile } from '@common/tile';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { GameDataService } from './game-data.service';
import { get } from 'http';

describe('GameViewService', () => {
    let service: GameDataService;
    let timerService: TimerService;
    const accessCode = 'test-access-code';
    const mockServer = {
        to: jest.fn().mockReturnThis(),
        emit: jest.fn(),
        in: jest.fn().mockReturnThis(),
        socketsLeave: jest.fn(),
    } as unknown as Server;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameDataService,
                {
                    provide: TimerService,
                    useValue: { storeTimer: jest.fn() },
                },
            ],
        }).compile();

        service = module.get<GameDataService>(GameDataService);
        timerService = module.get<TimerService>(TimerService);
    });

    describe('initializeGameData', () => {
        it('should initialize game data with the correct characters and map', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            const gameData = service.gameData.get(accessCode);
            expect(gameData?.gameMap).toEqual(MOCK_GAME_MAP_1);
            expect(gameData?.playerList).toEqual([]);
            expect(timerService.storeTimer).toHaveBeenCalledWith(accessCode, { countDown: 0, timeStamp: 0, interval: null });
        });
    });

    describe('setActivePlayer', () => {
        it('should set the active player correctly', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            const newActivePlayer = MOCK_CHARACTER_LIST[0];
            service.setActivePlayer(accessCode, newActivePlayer);
            const result = service.getActivePlayer(accessCode);
            expect(result).toEqual(newActivePlayer);
        });

        it('should not change active player if game data is null', () => {
            service.gameData.set(accessCode, null);
            const newActivePlayer = MOCK_CHARACTER_LIST[1];
            service.setActivePlayer(accessCode, newActivePlayer);
            const result = service.getActivePlayer(accessCode);
            expect(result).not.toEqual(newActivePlayer);
        });
    });

    it("should change active player's index correctly", () => {
        const mockData = { ...MOCK_GAME_DATA_1, activePlayerIndex: 0 };
        service.gameData.set(accessCode, mockData);
        service.changeActivePlayerIndex(accessCode, 1);
        const result = service.getActivePlayerIndex(accessCode);
        expect(result).toEqual(1);
    });

    it("should not change active player's index if game data is null", () => {
        service.gameData.set(accessCode, null);
        service.changeActivePlayerIndex(accessCode, 1);
        const result = service.getActivePlayerIndex(accessCode);
        expect(result).toBe(-1);
    });

    describe('getPlayerById', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player with the specified ID when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerById(accessCode, MOCK_CHARACTER_1.id);
            expect(result).toEqual(MOCK_CHARACTER_1);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerById('non-existent-access-code', MOCK_CHARACTER_1.id);
            expect(result).toBeUndefined();
        });

        it('should return undefined when player is not found in playerList', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerById(accessCode, 'non-existent-player-id');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerBySocketId', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player with the specified socket ID when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerBySocketId(accessCode, MOCK_CHARACTER_1.socketId);
            expect(result).toEqual(MOCK_CHARACTER_1);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerBySocketId('non-existent-access-code', MOCK_CHARACTER_1.socketId);
            expect(result).toBeUndefined();
        });

        it('should return undefined when player is not found by socket ID', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerBySocketId(accessCode, 'non-existent-socket-id');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerList and setPlayerList', () => {
        it('should set and get the player list correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });
        it('should return the player list when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerList('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('setGameMapTile and getGameMapTile', () => {
        it('should set and get the game map tile correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            const position: Coordinate = { x: 0, y: 0 };
            const newTile: Tile = { tileType: 1, tileUrl: 'new-url', tileCoord: position };
            service.setGameMapTile(accessCode, position, newTile);
            const result = service.getGameMapTile(accessCode, position);
            expect(result).toEqual(newTile);
        });

        it('should return undefined when game data does not exist', () => {
            const position: Coordinate = { x: 0, y: 0 };
            const result = service.getGameMapTile('non-existent-access-code', position);
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerAttacker', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return playerOne when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.getPlayerAttacker(accessCode);

            const result = service.getPlayerAttacker(accessCode);
            expect(result).toEqual(MOCK_GAME_DATA_1.playerAttacker);
        });

        it('should return null when playerOne is null', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerAttacker(accessCode, null);

            const result = service.getPlayerAttacker(accessCode);
            expect(result).toBeNull();
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerAttacker('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerDefender', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return playerTwo when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.getPlayerDefender(accessCode);

            const result = service.getPlayerDefender(accessCode);
            expect(result).toEqual(MOCK_GAME_DATA_1.playerDefender);
        });

        it('should return null when playerTwo is null', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            service.setPlayerDefender(accessCode, null);

            const result = service.getPlayerDefender(accessCode);
            expect(result).toBeNull();
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerDefender('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getGameMapTile', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the game map tile at the specified position when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            const position: Coordinate = { x: 0, y: 0 };
            const expectedTile = MOCK_GAME_MAP_1.mapGrid[position.x][position.y];

            const result = service.getGameMapTile(accessCode, position);
            expect(result).toEqual(expectedTile);
        });

        it('should return undefined when game data does not exist', () => {
            const position: Coordinate = { x: 0, y: 0 };
            const result = service.getGameMapTile('non-existent-access-code', position);
            expect(result).toBeUndefined();
        });

        it('should handle out-of-bounds positions gracefully', () => {
            const position: Coordinate = { x: 1, y: 1 };
            const result = service.getGameMapTile(accessCode, position);
            expect(result).toBeUndefined();
        });
    });

    describe('getActivePlayer', () => {
        it('should return the active player based on the active player index', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            const result = service.getActivePlayer(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST[1]);
        });
    });

    describe('setGameMap', () => {
        it('should set the game map for the given access code', () => {
            const newGameMap = { ...MOCK_GAME_MAP_1, mapName: 'New Game Map' };

            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            service.setGameMap(accessCode, newGameMap);
            const updatedGameData = service.gameData.get(accessCode);
            expect(updatedGameData?.gameMap).toEqual(newGameMap);
        });
    });
    describe('getGameMap', () => {
        it('should return the game map for the given access code', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            const result = service.getGameMap(accessCode);
            expect(result).toEqual(MOCK_GAME_DATA_1.gameMap);
        });

        it('should return undefined if no game data exists for the given access code', () => {
            const result = service.getGameMap('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getIsInCombat and setIsInCombat', () => {
        it('should set and get isInCombat correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_MAP_1);
            expect(service.getIsInCombat(accessCode)).toBeUndefined();
            service.setIsInCombat(accessCode, true);
            expect(service.getIsInCombat(accessCode)).toBe(true);
            service.setIsInCombat(accessCode, false);
            expect(service.getIsInCombat(accessCode)).toBe(false);
        });

        it('should return undefined if game data does not exist', () => {
            const nonExistentAccessCode = 'non-existent-access-code';
            expect(service.getIsInCombat(nonExistentAccessCode)).toBeUndefined();
            service.setIsInCombat(nonExistentAccessCode, true);
            expect(service.getIsInCombat(nonExistentAccessCode)).toBeUndefined();
        });
    });

    describe('getCurrentTime', () => {
        it('should return the current time in "HH:mm:ss" format', () => {
            const mockDate = new Date('2024-11-03T15:04:05');
            jest.spyOn(global, 'Date').mockImplementation(() => mockDate);

            const result = service.getCurrentTime();

            expect(result).toBe('15:04:05');
        });

        it('should return a time in 24-hour "HH:mm:ss" format', () => {
            const result = service.getCurrentTime();

            const timeFormat = /^\d{2}:\d{2}:\d{2}$/;
            expect(result).toMatch(timeFormat);
        });
    });

    describe('getPlayerExited', () => {
        it('should return the list of exited players for the given access code', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            const result = service.getPlayerExited(accessCode);
            expect(result).toEqual(MOCK_GAME_DATA_1.exitedPlayers);
        });

        it('should return an empty array if no game data exists for the given access code', () => {
            const result = service.getPlayerExited('non-existent-access-code');
            expect(result).toEqual([]);
        });
    });

    describe('deleteGameData', () => {
        it('should delete the game data for the given access code', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            service.deleteGameData(accessCode);
            const result = service.gameData.get(accessCode);
            expect(result).toBeUndefined();
        });
    });

    describe('addPlayerExited', () => {
        it('should add a player to the list of exited players for the given access code', () => {
            service.gameData.set(accessCode, MOCK_GAME_DATA_1);
            const exitedPlayer = MOCK_CHARACTER_1;
            service.addPlayerExited(accessCode, exitedPlayer);
            const updatedGameData = service.gameData.get(accessCode);
            const expectedExitedPlayers = [
                {
                    id: exitedPlayer.id,
                    name: exitedPlayer.name,
                    gamesWon: exitedPlayer.gamesWon,
                    isAdmin: exitedPlayer.isAdmin,
                },
            ];
            expect(updatedGameData?.exitedPlayers).toEqual(expectedExitedPlayers);
        });
    });
});
