/* eslint-disable max-lines */
// On a désactivé la règle max-lines pour ce fichier car il contient des tests sur des methodes getter/setter sans logique. On a implémenté pour avoir
// une couverture de code à 100%.
import { MOCK_CHARACTER_1, MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { TimerService } from '@app/services/timer/timer.service';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
import { Tile } from '@common/tile';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { GameViewService } from './game-view.service';

describe('GameViewService', () => {
    let service: GameViewService;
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
                GameViewService,
                {
                    provide: TimerService,
                    useValue: { storeTimer: jest.fn() },
                },
            ],
        }).compile();

        service = module.get<GameViewService>(GameViewService);
        timerService = module.get<TimerService>(TimerService);  
    });

    describe('initializeGameData', () => {
        it('should initialize game data with the correct characters and map', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const gameData = service.getGameData(accessCode);
            expect(gameData?.gameMap).toEqual(MOCK_GAME_1);
            expect(gameData?.playerList).toEqual([]);
            expect(timerService.storeTimer).toHaveBeenCalledWith(accessCode, gameData?.timer);
        });
    });

    describe('getGameData and setGameData', () => {
        it('should set and get game data correctly', () => {
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };
            service.setGameData(accessCode, mockGameData);
            const result = service.getGameData(accessCode);
            expect(result?.playerList).toEqual(MOCK_CHARACTER_LIST);
        });
    });

    describe('getPlayerById', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player with the specified ID when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerById(accessCode, MOCK_CHARACTER_1.id);
            expect(result).toEqual(MOCK_CHARACTER_1);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerById('non-existent-access-code', MOCK_CHARACTER_1.id);
            expect(result).toBeUndefined();
        });

        it('should return undefined when player is not found in playerList', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerById(accessCode, 'non-existent-player-id');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerByPosition', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player at the specified position when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const position: Coordinate = { x: 0, y: 0 };
            const result = service.getPlayerByPosition(accessCode, position);
            expect(result).toEqual(MOCK_CHARACTER_1);
        });

        it('should return undefined when game data does not exist', () => {
            const position: Coordinate = { x: 0, y: 0 };
            const result = service.getPlayerByPosition('non-existent-access-code', position);
            expect(result).toBeUndefined();
        });

        it('should return undefined when no player is at the specified position', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const position: Coordinate = { x: 99, y: 99 }; // Assuming this position is unoccupied
            const result = service.getPlayerByPosition(accessCode, position);
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerBySocketId', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player with the specified socket ID when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerBySocketId(accessCode, MOCK_CHARACTER_1.socketId);
            expect(result).toEqual(MOCK_CHARACTER_1);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerBySocketId('non-existent-access-code', MOCK_CHARACTER_1.socketId);
            expect(result).toBeUndefined();
        });

        it('should return undefined when player is not found by socket ID', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerBySocketId(accessCode, 'non-existent-socket-id');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerList and setPlayerList', () => {
        it('should set and get the player list correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });
    });

    describe('getPlayerList', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });

        it('should return the player list when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);

            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });

        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerList('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('playerExit', () => {
        it('should remove a player and update exited players', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            service.playerExit(accessCode, MOCK_CHARACTER_1, mockServer);

            const exitedPlayers = service.getExitedPlayers(accessCode);
            expect(exitedPlayers?.find((p) => p.id === MOCK_CHARACTER_1.id)).toBeDefined();
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(expect.any(String), expect.anything());
        });
    });

    describe('getExitedPlayers', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });
    
        it('should return exitedPlayers when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const exitedPlayers = [
                { id: 'player1', name: 'Player One', gamesWon: 2, isAdmin: false },
                { id: 'player2', name: 'Player Two', gamesWon: 5, isAdmin: false },
            ];
            if (service['gameData'].get(accessCode)) {
                service['gameData'].get(accessCode)!.exitedPlayers = exitedPlayers;
            }
            const result = service.getExitedPlayers(accessCode);
            expect(result).toEqual(exitedPlayers);
        });
    
        it('should return undefined when game data does not exist', () => {
            const result = service.getExitedPlayers('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    
        it('should return an empty array when exitedPlayers is empty', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            if (service['gameData'].get(accessCode)) {
                service['gameData'].get(accessCode)!.exitedPlayers = [];
            }
            const result = service.getExitedPlayers(accessCode);
            expect(result).toEqual([]);
        });
    });

    describe('getActivePlayerId and changePlayerTurn', () => {
        it('should return the active player ID and change the active player index', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            expect(service.getActivePlayerId(accessCode)).toBe(MOCK_CHARACTER_LIST[0].id);

            service.changePlayerTurn(accessCode);
            expect(service.getActivePlayerId(accessCode)).toBe(MOCK_CHARACTER_LIST[1].id);
        });

        it('should return undefined if there is no active player', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, []);
            expect(service.getActivePlayerId(accessCode)).toBeUndefined();
        });

        it('should return undefined if activePlayerIndex is out of bounds', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            if (service['gameData'].get(accessCode)) service['gameData'].get(accessCode).activePlayerIndex = -1;
            expect(service.getActivePlayerId(accessCode)).toBeUndefined();

            if (service['gameData'].get(accessCode)) service['gameData'].get(accessCode).activePlayerIndex = MOCK_CHARACTER_LIST.length;
            expect(service.getActivePlayerId(accessCode)).toBeUndefined();
        });
    });

    describe('incrementTurnCounter', () => {
        it('should increment the turn counter', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.incrementTurnCounter(accessCode);
            expect(service.getTurnCounter(accessCode)).toBe(1);
        });
    });

    describe('deleteGame', () => {
        it('should delete the game data and notify players', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.deleteGame(accessCode, mockServer);
            expect(service.getGameData(accessCode)).toBeUndefined();
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(expect.any(String), expect.anything());
        });
    });

    describe('setGameMapTile and getGameMapTile', () => {
        it('should set and get the game map tile correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const position: Coordinate = { x: 0, y: 0 };
            const newTile: Tile = { tileType: 1, tileUrl: 'new-url', tileCoord: position };
            service.setGameMapTile(accessCode, position, newTile);
            const result = service.getGameMapTile(accessCode, position);
            expect(result).toEqual(newTile);
        });
    });

    describe('removeGameMapTileItem', () => {
        it('should remove the item from a specified tile', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const position: Coordinate = { x: 0, y: 0 };
            service.removeGameMapTileItem(accessCode, position);
            const tile = service.getGameMapTile(accessCode, position);
            expect(tile?.itemType).toBe('');
        });
    });

    describe('resetPlayerHealth', () => {
        it('should reset health of both players to their max health', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const playerOne = { ...MOCK_CHARACTER_1, health: 1, maxHealth: 6 };
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'player2', health: 2, maxHealth: 6 };
            service.setPlayerOne(accessCode, playerOne);
            service.setPlayerTwo(accessCode, playerTwo);

            service.resetPlayerHealth(accessCode);
            expect(service.getPlayerOne(accessCode)?.health).toBe(playerOne.maxHealth);
            expect(service.getPlayerTwo(accessCode)?.health).toBe(playerTwo.maxHealth);
        });
    });

    describe('getPlayerOne', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });
    
        it('should return playerOne when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const playerOne = { ...MOCK_CHARACTER_1, id: 'playerOne' };
            service.setPlayerOne(accessCode, playerOne);
    
            const result = service.getPlayerOne(accessCode);
            expect(result).toEqual(playerOne);
        });
    
        it('should return null when playerOne is null', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerOne(accessCode, null);
    
            const result = service.getPlayerOne(accessCode);
            expect(result).toBeNull();
        });
    
        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerOne('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getPlayerTwo', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });
    
        it('should return playerTwo when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'playerTwo' };
            service.setPlayerTwo(accessCode, playerTwo);
    
            const result = service.getPlayerTwo(accessCode);
            expect(result).toEqual(playerTwo);
        });
    
        it('should return null when playerTwo is null', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerTwo(accessCode, null);
    
            const result = service.getPlayerTwo(accessCode);
            expect(result).toBeNull();
        });
    
        it('should return undefined when game data does not exist', () => {
            const result = service.getPlayerTwo('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });
    
    describe('getTurnCounter', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });
    
        it('should return the turn counter when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            if (service['gameData'].get(accessCode)) {
                service['gameData'].get(accessCode)!.turnCounter = 3;
            }
    
            const result = service.getTurnCounter(accessCode);
            expect(result).toBe(3);
        });
    
        it('should return undefined when game data does not exist', () => {
            const result = service.getTurnCounter('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });
    
    describe('getGameMapTile', () => {
        beforeEach(() => {
            service['gameData'].clear();
        });
    
        it('should return the game map tile at the specified position when game data exists', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const position: Coordinate = { x: 0, y: 0 };
            const expectedTile = MOCK_GAME_1.mapGrid[position.x][position.y];
    
            const result = service.getGameMapTile(accessCode, position);
            expect(result).toEqual(expectedTile);
        });
    
        it('should return undefined when game data does not exist', () => {
            const position: Coordinate = { x: 0, y: 0 };
            const result = service.getGameMapTile('non-existent-access-code', position);
            expect(result).toBeUndefined();
        });
    
        it('should handle out-of-bounds positions gracefully', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const position: Coordinate = { x: 999, y: 999 };
    
            expect(() => {
                service.getGameMapTile(accessCode, position);
            }).toThrow();
        });
    });
    

    describe('findSpawnPoint', () => {
        it('should return coordinates of all spawn points', () => {
            const modifiedMockGameMap = { ...MOCK_GAME_1 };
            modifiedMockGameMap.mapGrid[0][0].itemType = ItemType.SpawnPoint;

            service.initializeGameData(accessCode, modifiedMockGameMap);
            const spawnPoints = service.findSpawnPoint(accessCode);
            expect(spawnPoints).toEqual(expect.arrayContaining([{ x: 0, y: 0 }]));
        });

        it('should return an empty array if no game data exists for the given access code', () => {
            const result = service.findSpawnPoint('non-existent-access-code');
            expect(result).toEqual([]);
        });
    });

    describe('removeRemainingSpawnPoint', () => {
        it('should remove spawn points from the specified coordinates', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const spawnPoints: Coordinate[] = [{ x: 0, y: 0 }];
            service.removeRemainingSpawnPoint(accessCode, spawnPoints);

            const tile = service.getGameMapTile(accessCode, spawnPoints[0]);
            expect(tile?.itemType).toBe('');
        });
    });

    describe('getActivePlayerIndex', () => {
        it('should return the active player index for the given access code', () => {
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 1,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            const result = service.getActivePlayerIndex(accessCode);
            expect(result).toBe(1);
        });

        it('should return undefined if no game data exists for the given access code', () => {
            const result = service.getActivePlayerIndex('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getTimer', () => {
        it('should return the timer for the given access code', () => {
            const mockTimer = { countDown: 30, timeStamp: Date.now(), interval: null, expirationEvent: 'end-turn' };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: mockTimer,
            };

            service.setGameData(accessCode, mockGameData);
            const result = service.getTimer(accessCode);
            expect(result).toEqual(mockTimer);
        });

        it('should return undefined if no game data exists for the given access code', () => {
            const result = service.getTimer('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });

    describe('getActivePlayer', () => {
        it('should return the active player based on the active player index', () => {
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 1,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            const result = service.getActivePlayer(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST[1]);
        });
    });

    describe('setTurnCounter', () => {
        it('should set the turn counter for the given access code', () => {
            const TURN_COUNTER = 5;
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            service.setTurnCounter(accessCode, TURN_COUNTER);
            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.turnCounter).toBe(TURN_COUNTER);
        });
    });

    describe('setGameMap', () => {
        it('should set the game map for the given access code', () => {
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: null,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            const newGameMap = { ...MOCK_GAME_1, mapName: 'New Game Map' };

            service.setGameData(accessCode, mockGameData);
            service.setGameMap(accessCode, newGameMap);
            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.gameMap).toEqual(newGameMap);
        });
    });
    describe('getGameMap', () => {
        it('should return the game map for the given access code', () => {
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: MOCK_CHARACTER_LIST,
                playerOne: MOCK_CHARACTER_1,
                playerTwo: MOCK_CHARACTER_1,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            const result = service.getGameMap(accessCode);
            expect(result).toEqual(MOCK_GAME_1);
        });

        it('should return undefined if no game data exists for the given access code', () => {
            const result = service.getGameMap('non-existent-access-code');
            expect(result).toBeUndefined();
        });
    });
    describe('decrementFleeAttemptPlayer1', () => {
        it('should decrement the flee attempts remaining for player one', () => {
            const playerOne = { ...MOCK_CHARACTER_1, fleeAttemptRemaining: 3 };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: [playerOne],
                playerOne,
                playerTwo: null,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            service.decrementFleeAttemptPlayer1(accessCode);
            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.playerOne?.fleeAttemptRemaining).toBe(2);
        });
    });
    describe('decrementFleeAttemptPlayer2', () => {
        it('should decrement the flee attempts remaining for player two', () => {
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'player2', fleeAttemptRemaining: 3 };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: [MOCK_CHARACTER_1, playerTwo],
                playerOne: MOCK_CHARACTER_1,
                playerTwo,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            service.decrementFleeAttemptPlayer2(accessCode);
            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.playerTwo?.fleeAttemptRemaining).toBe(2);
        });
    });
    describe('decrementLifePlayer2', () => {
        it('should decrement the health of player two', () => {
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'player2', health: 5 };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: [MOCK_CHARACTER_1, playerTwo],
                playerOne: MOCK_CHARACTER_1,
                playerTwo,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };
            const FINAL_HEALTH = playerTwo.health - 1;

            service.setGameData(accessCode, mockGameData);
            service.decrementLifePlayer2(accessCode);
            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.playerTwo?.health).toBe(FINAL_HEALTH);
        });
    });
    describe('resetPlayerHealth', () => {
        it('should reset the health of player one and player two to their max health and leave other players unchanged', () => {
            const playerOne = { ...MOCK_CHARACTER_1, health: 3, maxHealth: 10 };
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'player2', health: 2, maxHealth: 8 };
            const otherPlayer = { ...MOCK_CHARACTER_1, id: 'player3', health: 5, maxHealth: 5 };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: [playerOne, playerTwo, otherPlayer],
                playerOne,
                playerTwo,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            service.resetPlayerHealth(accessCode);

            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.playerOne?.health).toBe(playerOne.maxHealth);
            expect(updatedGameData?.playerTwo?.health).toBe(playerTwo.maxHealth);
            expect(updatedGameData?.playerList.find((p) => p.id === 'player3')?.health).toBe(otherPlayer.maxHealth);
        });
    });

    describe('resetPlayerMovementLeft', () => {
        it("should reset each player's movement left to their speed", () => {
            const playerOne = { ...MOCK_CHARACTER_1, movementLeft: 0, speed: 4 };
            const playerTwo = { ...MOCK_CHARACTER_1, id: 'player2', movementLeft: 1, speed: 6 };
            const mockGameData = {
                gameMap: MOCK_GAME_1,
                playerList: [playerOne, playerTwo],
                playerOne,
                playerTwo,
                exitedPlayers: [],
                turnCounter: 0,
                activePlayerIndex: 0,
                timer: { countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' },
            };

            service.setGameData(accessCode, mockGameData);
            service.resetPlayerMovementLeft(accessCode);

            const updatedGameData = service.getGameData(accessCode);
            expect(updatedGameData?.playerList[0].movementLeft).toBe(playerOne.speed);
            expect(updatedGameData?.playerList[1].movementLeft).toBe(playerTwo.speed);
        });
    });

    describe('getIsInCombat and setIsInCombat', () => {
        it('should set and get isInCombat correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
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
});
