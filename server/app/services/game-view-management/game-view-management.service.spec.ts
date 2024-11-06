import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';
import { GameViewManagementService } from './game-view-management.service';

describe('GameViewManagementService', () => {
    let service: GameViewManagementService;
    let gameViewService: GameViewService;
    let movementService: MovementService;
    let turnManagementService: TurnManagementService;
    const characterId = 'character1';
    const emit: jest.Mock = jest.fn();
    const mockServer: Partial<Server> = { to: jest.fn().mockReturnValue({ emit }), emit };
    const mockClient: Partial<Socket> = { emit: jest.fn() };
    const accessCode = 'test-access-code';
    const mockCharacter: Character = { ...MOCK_CHARACTER_1 };
    const mockPlayerList: Character[] = [
        { ...MOCK_CHARACTER_1, id: 'player1' },
        { ...MOCK_CHARACTER_1, id: 'player2' },
    ];
    const mockReachableTileInfo: ReachableTileInfo[] = [
        {
            coordinate: { x: 1, y: 1 },
            path: [
                { x: 1, y: 0 },
                { x: 1, y: 1 },
            ],
            cost: 1,
        },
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
                    provide: GameViewService,
                    useValue: {
                        initializeGameData: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_1),
                        getPlayerList: jest.fn().mockReturnValue(mockPlayerList),
                        getPlayerById: jest.fn().mockReturnValue(mockCharacter),
                        getTimer: jest.fn().mockReturnValue({ countDown: 0, timeStamp: 0, interval: null, expirationEvent: '' }),
                        getPlayerBySocketId: jest.fn().mockReturnValue(mockCharacter),
                        getActivePlayerId: jest.fn().mockReturnValue(characterId),
                        deleteGame: jest.fn(),
                        playerExit: jest.fn(),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        calculateReachableTilesWithPaths: jest.fn().mockResolvedValue(mockReachableTileInfo),
                        getMovementCostForTileType: jest.fn().mockReturnValue(0),
                    },
                },
                {
                    provide: TimeService,
                    useValue: {
                        getCurrentTime: jest.fn(),
                    },
                },
                {
                    provide: TurnManagementService,
                    useValue: {
                        handleEndTurn: jest.fn(),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        pauseTurnTimer: jest.fn(),
                        resumeTimer: jest.fn(),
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
        gameViewService = module.get<GameViewService>(GameViewService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);
        movementService = module.get<MovementService>(MovementService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('initializeGameData', () => {
        beforeEach(() => {
            service.initializeGameData(mockClient as Socket, accessCode, MOCK_GAME_1);
        });

        it('should initialise gameViewService', () => {
            expect(gameViewService.initializeGameData).toHaveBeenCalled();
        });

        it('should emit GameViewInitialized', () => {
            expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.GameViewInitialized, MOCK_GAME_1);
        });
    });

    describe('getPlayerList', () => {
        it('should emit the player list to the specified access code', () => {
            service.getPlayerList(accessCode, mockServer as Server);

            expect(gameViewService.getPlayerList).toHaveBeenCalledWith(accessCode);
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerList, mockPlayerList);
        });
    });

    describe('getPossibleMoves', () => {
        beforeEach(() => {
            if ((mockServer.to as jasmine.Spy).calls) {
                (mockServer.to as jasmine.Spy).calls.reset();
            }
        });

        it('should emit possible actions and moves for a character', async () => {
            const characterIdP1 = 'player1';

            const actionTab = [
                { x: 0, y: 1 },
                { x: 1, y: 2 },
            ];

            jest.spyOn(service['actionService'], 'isActionPossible').mockReturnValue(actionTab);
            jest.spyOn(service['movementService'], 'calculateReachableTilesWithPaths').mockResolvedValue(mockReachableTileInfo);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({
                ...mockCharacter,
                position: { x: 0, y: 0 },
                movementLeft: 5,
            });

            await service.getPossibleMoves(mockClient as Socket, accessCode, mockServer as Server, characterIdP1, true);

            expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.possibleActions, actionTab);
            expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.GetPossibleMoves, mockReachableTileInfo);
        });

        it('should not emit possible actions', async () => {
            const characterIdP1 = 'player1';
            const actionTab = [];
            jest.spyOn(service['actionService'], 'isActionPossible').mockReturnValue(actionTab);
            jest.spyOn(service['movementService'], 'calculateReachableTilesWithPaths').mockResolvedValue(mockReachableTileInfo);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({
                ...mockCharacter,
                position: { x: 0, y: 0 },
                movementLeft: 0,
            });

            const result = await service.getPossibleMoves(mockClient as Socket, accessCode, mockServer as Server, characterIdP1, true);

            expect(result).toBeUndefined();
            expect(mockClient.emit).not.toHaveBeenCalledWith(SocketEvent.possibleActions, actionTab);
        });
    });

    describe('setPlayerMove', () => {
        it('should emit invalid move if destination is unreachable', async () => {
            const destination: Coordinate = { x: 5, y: 5 };

            jest.spyOn(service['movementService'], 'calculateReachableTilesWithPaths').mockResolvedValue([]); // No reachable moves
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({ ...mockCharacter, name: 'PlayerOne', position: { x: 0, y: 0 }, speed: 3 });

            await service.setPlayerMove(mockClient as Socket, mockServer as Server, accessCode, characterId, destination);

            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: 'PlayerOne',
                message: LogMessage.InvalidMove,
                sentTime: undefined,
                is2PlayersToShow: true,
            });
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerMoved);
        });

        it('should emit playerMoved move if destination is reachable', async () => {
            const destination: Coordinate = { x: 1, y: 1 };

            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(1);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({ ...mockCharacter, name: 'PlayerOne', position: { x: 0, y: 0 }, speed: 3 });
            jest.spyOn(Math, 'random').mockReturnValue(0);

            await service.setPlayerMove(mockClient as Socket, mockServer as Server, accessCode, characterId, destination);

            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: 'PlayerOne',
                message: LogMessage.InvalidMove,
                sentTime: undefined,
                is2PlayersToShow: true,
            });
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerMoved);
        });

        it('fall on ice should call end turn', async () => {
            const destination: Coordinate = { x: 1, y: 1 };

            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(0);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({ ...mockCharacter, name: 'PlayerOne', position: { x: 0, y: 0 }, speed: 3 });
            jest.spyOn(turnManagementService, 'handleEndTurn');
            jest.spyOn(Math, 'random').mockReturnValue(0);

            await service.setPlayerMove(mockClient as Socket, mockServer as Server, accessCode, characterId, destination);

            expect(turnManagementService.handleEndTurn).toHaveBeenCalled();
        });

        it('not falling on ice should not call end turn', async () => {
            const destination: Coordinate = { x: 1, y: 1 };

            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(0);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({ ...mockCharacter, name: 'PlayerOne', position: { x: 0, y: 0 }, speed: 3 });
            jest.spyOn(turnManagementService, 'handleEndTurn');
            jest.spyOn(Math, 'random').mockReturnValue(1);

            await service.setPlayerMove(mockClient as Socket, mockServer as Server, accessCode, characterId, destination);

            expect(turnManagementService.handleEndTurn).not.toHaveBeenCalled();
        });
    });

    describe('handleDisconnectGameView', () => {
        it('should handle player exit and delete game if only one player remains', () => {
            const playerData = { ...mockCharacter, id: 'player1' };

            jest.spyOn(gameViewService, 'getPlayerBySocketId').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue([playerData]);
            jest.spyOn(gameViewService, 'deleteGame');
            jest.spyOn(gameViewService, 'playerExit').mockImplementation();

            service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

            expect(gameViewService.getPlayerBySocketId).toHaveBeenCalledWith(accessCode, mockClient.id);
            expect(gameViewService.deleteGame).toHaveBeenCalledWith(accessCode, mockServer as Server);
        });

        it('should handle player exit and emit remaining players if more than one player remains', () => {
            const playerData = { ...mockCharacter, id: 'player2' };
            const remainingPlayers = [mockCharacter, playerData];

            jest.spyOn(gameViewService, 'getPlayerBySocketId').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue(remainingPlayers);
            jest.spyOn(gameViewService, 'playerExit');

            service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerList, remainingPlayers);
        });

        it('should end turn if activePlayer', () => {
            const playerData = { ...mockCharacter, id: characterId };

            jest.spyOn(gameViewService, 'getPlayerBySocketId').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue([playerData]);
            jest.spyOn(gameViewService, 'deleteGame');
            jest.spyOn(gameViewService, 'playerExit').mockImplementation();
            jest.spyOn(turnManagementService, 'handleEndTurn');

            service.handleDisconnectGameView(mockClient as Socket, accessCode, mockServer as Server);

            expect(turnManagementService.handleEndTurn).toHaveBeenCalled();
        });
    });
});
