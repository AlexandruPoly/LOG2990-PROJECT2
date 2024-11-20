import { ServerMessage } from '@app/const/const-message';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_NO_POSITION } from '@app/mocks/mock-character';
import { EMPTY_GAME_STATS, MOCK_GAME_MAP_1, MOCK_GAME_MAP_2, MOCK_GAME_MAP_3 } from '@app/mocks/mock-games';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';
import { GameViewManagementService } from './game-view-management.service';

describe('GameViewManagementService', () => {
    let service: GameViewManagementService;
    let gameDataService: GameDataService;
    let turnManagementService: TurnManagementService;
    const characterId = 'character1';
    const emit: jest.Mock = jest.fn();
    const mockServer: Partial<Server> = {
        to: jest.fn().mockReturnValue({ emit }),
        emit,
        in: jest.fn().mockReturnValue({
            socketsLeave: jest.fn(), // Mock de socketsLeave
        }),
    };
    const mockClient: Partial<Socket> = { emit: jest.fn() };
    const accessCode = 'test-access-code';
    const mockCharacter: Character = { ...MOCK_CHARACTER_1 };
    const mockPlayerList: Character[] = [
        { ...MOCK_CHARACTER_NO_POSITION, id: 'player1' },
        { ...MOCK_CHARACTER_NO_POSITION, id: 'player2' },
    ];

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameViewManagementService,
                {
                    provide: ActionService,
                    useValue: {
                        isActionPossible: jest.fn(),
                    },
                },
                {
                    provide: GameDataService,
                    useValue: {
                        initializeGameData: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_MAP_1),
                        getPlayerList: jest.fn().mockReturnValue(mockPlayerList),
                        getPlayerById: jest.fn().mockReturnValue(mockCharacter),
                        getTimer: jest.fn().mockReturnValue({ countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' }),
                        getPlayerBySocketId: jest.fn().mockReturnValue(mockCharacter),
                        getActivePlayer: jest.fn().mockReturnValue(mockCharacter),
                        getActivePlayerId: jest.fn().mockReturnValue(characterId),
                        getDebugState: jest.fn().mockReturnValue(false),
                        addPlayerExited: jest.fn(),
                        getPlayerExited: jest.fn(),
                        setPlayerList: jest.fn(),
                        deleteGameData: jest.fn(),
                        playerExit: jest.fn(),
                        setGameMap: jest.fn(),
                        getGameStats: jest.fn().mockReturnValue(EMPTY_GAME_STATS),
                        getIsPostGame: jest.fn().mockReturnValue(false),
                        getTileString: jest.fn().mockReturnValue('1'),
                        getCurrentTime: jest.fn().mockReturnValue(0),
                    },
                },
                {
                    provide: TurnManagementService,
                    useValue: {
                        endTurn: jest.fn(),
                        deleteTimer: jest.fn(),
                    },
                },
                {
                    provide: CombatManagementService,
                    useValue: {
                        handlePlayerExit: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<GameViewManagementService>(GameViewManagementService);
        gameDataService = module.get<GameDataService>(GameDataService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('initializeGameData', () => {
        it('should initialise gameDataService', () => {
            service.initializeGameData(mockClient as Socket, accessCode, MOCK_GAME_MAP_1);
            expect(gameDataService.initializeGameData).toHaveBeenCalled();
        });

        it('should emit GameViewInitialized', () => {
            service.initializeGameData(mockClient as Socket, accessCode);
            expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.GameMapInitialized, MOCK_GAME_MAP_1);
        });
    });
    describe('initializeGameView', () => {
        it('should set player list and assign spawn points', () => {
            jest.spyOn(service, 'assignSpawnPointsToPlayers');
            service.initializeGameView(accessCode, mockPlayerList);
            expect(gameDataService.setPlayerList).toHaveBeenCalledWith(accessCode, mockPlayerList);
            expect(service.assignSpawnPointsToPlayers).toHaveBeenCalledWith(accessCode);
        });
    });
    describe('getPossibleMoves', () => {
        beforeEach(() => {
            if ((mockServer.to as jasmine.Spy).calls) {
                (mockServer.to as jasmine.Spy).calls.reset();
            }
        });

        describe('handleDisconnectGameView', () => {
            it('should handle player exit and delete game if only one player remains', () => {
                const playerData = { ...mockCharacter, id: 'player1' };

                jest.spyOn(gameDataService, 'getPlayerBySocketId').mockReturnValue(playerData);
                jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerData]);
                jest.spyOn(service, 'deleteGame');
                jest.spyOn(service, 'playerExit').mockImplementation();

                service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

                expect(gameDataService.getPlayerBySocketId).toHaveBeenCalledWith(accessCode, mockClient.id);
                expect(service.deleteGame).toHaveBeenCalledWith(accessCode, mockServer as Server);
            });

            it('should handle player exit and emit remaining players if more than one player remains', () => {
                const playerData = { ...mockCharacter, id: 'player2' };
                const remainingPlayers = [mockCharacter, playerData];

                jest.spyOn(gameDataService, 'getPlayerBySocketId').mockReturnValue(playerData);
                jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue(remainingPlayers);
                jest.spyOn(service, 'playerExit');

                service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

                expect(mockServer.to).toHaveBeenCalledWith(accessCode);
                expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerLeft, {
                    exitedPlayers: undefined,
                    gameMap: MOCK_GAME_MAP_1,
                    characterList: remainingPlayers,
                    message: ServerMessage.PlayerLeftMessage,
                    userName: playerData.name,
                    isInGame: true,
                    sentTime: 0,
                    playerId: playerData.id,
                });
            });

            it('should end turn if activePlayer', () => {
                const playerData = { ...mockCharacter, id: characterId };

                jest.spyOn(gameDataService, 'getPlayerBySocketId').mockReturnValue(playerData);
                jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerData]);
                jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(playerData);
                jest.spyOn(service, 'deleteGame');
                jest.spyOn(service, 'playerExit').mockImplementation();
                jest.spyOn(turnManagementService, 'endTurn');

                service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

                expect(turnManagementService.endTurn).toHaveBeenCalled();
            });
        });
    });
    describe('findSpawnPoint', () => {
        it('should return all spawn points on the map', () => {
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_3);

            const result = service.findSpawnPoint(accessCode);

            expect(result).toEqual([
                { x: 0, y: 1 },
                { x: 1, y: 0 },
            ]);
        });

        it('should return an empty array if no spawn points are found', () => {
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_2);

            const result = service.findSpawnPoint(accessCode);

            expect(result).toEqual([]);
        });
    });
    describe('removeSpawnPoint', () => {
        it('should remove spawn point from the map', () => {
            const gameMap = { ...MOCK_GAME_MAP_3 };
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(gameMap);

            service.removeRemainingSpawnPoint(accessCode, [{ x: 0, y: 1 }]);

            expect(gameDataService.setGameMap).toHaveBeenCalledWith(accessCode, {
                ...gameMap,
                mapGrid: [
                    [MOCK_GAME_MAP_3.mapGrid[0][0], MOCK_GAME_MAP_3.mapGrid[0][1]],
                    [{ ...MOCK_GAME_MAP_3.mapGrid[1][0], itemType: '' }, MOCK_GAME_MAP_3.mapGrid[1][1]],
                ],
            });
        });
    });
    describe('assignSpawnPointsToPlayers', () => {
        it('should assign spawn points to players', () => {
            const mockSpawnPoints = [
                { x: 0, y: 1 },
                { x: 1, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 0 },
            ];
            const playerList = mockPlayerList;
            jest.spyOn(service, 'findSpawnPoint').mockReturnValue(mockSpawnPoints);
            jest.spyOn(service, 'removeRemainingSpawnPoint');
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue(playerList);

            service.assignSpawnPointsToPlayers(accessCode);

            expect(playerList[0].spawnPosition).not.toBe({});
            expect(playerList[1].spawnPosition).not.toBe({});
        });
    });
});
