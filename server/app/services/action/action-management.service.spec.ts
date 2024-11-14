import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { MOCK_GAME_MAP_1, MOCK_REACHABLE_TILE_INFO } from '@app/mocks/mock-games';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { ActionManagementService } from './action-management.service';
import { ActionService } from './action.service';

jest.useFakeTimers();

describe('ActionManagementService', () => {
    const accessCode = 'accessCode';
    const characterId = 'characterId';
    let service: ActionManagementService;
    let actionService: ActionService;
    let gameDataService: GameDataService;
    let movementService: MovementService;
    let turnManagementService: TurnManagementService;
    let mockServer: Partial<Server>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ActionManagementService,
                { provide: ActionService, useValue: { actionPerformedOn: jest.fn(), isActionPossible: jest.fn() } },
                {
                    provide: GameDataService,
                    useValue: {
                        getPlayerById: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_MAP_1),
                        getPlayerList: jest.fn(),
                        getActivePlayer: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getCurrentTime: jest.fn().mockReturnValue(0),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        calculateReachableTilesWithPaths: jest.fn().mockResolvedValue([
                            { x: 1, y: 1 },
                            { x: 2, y: 2 },
                        ]),
                        getReachableTilePath: jest.fn(),
                        getMovementCostForTileType: jest.fn(),
                        fallOnIce: jest.fn(),
                    },
                },
                { provide: TurnManagementService, useValue: { pauseTurnTimer: jest.fn(), resumeTurnTimer: jest.fn(), endTurn: jest.fn() } },
            ],
        }).compile();

        service = module.get<ActionManagementService>(ActionManagementService);
        actionService = module.get<ActionService>(ActionService);
        gameDataService = module.get<GameDataService>(GameDataService);
        movementService = module.get<MovementService>(MovementService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);

        mockServer = {
            to: jest.fn(() => mockServer as any),
            emit: jest.fn(),
        };
    });

    describe('handleAction', () => {
        it('should call getActionsAvailable if action is performed', () => {
            const actionPosition: Coordinate = { x: 1, y: 1 };
            jest.spyOn(actionService, 'actionPerformedOn').mockReturnValue(true);
            jest.spyOn(service, 'getActionsAvailable').mockImplementation();

            service.handleAction(mockServer as Server, accessCode, characterId, actionPosition);

            expect(actionService.actionPerformedOn).toHaveBeenCalledWith(mockServer, accessCode, actionPosition, expect.anything());
            expect(service.getActionsAvailable).toHaveBeenCalledWith(mockServer, accessCode);
        });
    });

    describe('handlePlayerMoved', () => {
        it('should emit InvalidMove if destination is not reachable', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap');
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths');
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(null);

            await service.handlePlayerMoved(mockServer as Server, accessCode, characterId, destination);
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.InvalidMove,
                sentTime: expect.any(Number),
            });
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerMoved);
        });
        it('should end turn if player falls on ice', async () => {
            const destination: Coordinate = { x: 1, y: 0 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths').mockResolvedValueOnce;
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(MOCK_REACHABLE_TILE_INFO);
            jest.spyOn(movementService, 'fallOnIce').mockReturnValue(true);
            jest.spyOn(service, 'emitDelay').mockImplementation(async () => Promise.resolve());
            await service.handlePlayerMoved(mockServer as Server, accessCode, characterId, destination);

            expect(turnManagementService.endTurn).toHaveBeenCalledWith(mockServer, accessCode);
        });
        it('should emit playerList if player moves', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths').mockResolvedValueOnce;
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(MOCK_REACHABLE_TILE_INFO);
            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(1);
            jest.spyOn(movementService, 'fallOnIce').mockReturnValue(false);
            jest.spyOn(service, 'emitDelay').mockImplementation(async () => Promise.resolve());
            jest.spyOn(service, 'emitPlayerList');
            await service.handlePlayerMoved(mockServer as Server, accessCode, characterId, destination);

            expect(service.emitPlayerList).toHaveBeenCalled();
            expect(turnManagementService.resumeTurnTimer).toHaveBeenCalled();
        });

        it('should return if gameMap is not found', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(null);

            await service.handlePlayerMoved(mockServer as Server, accessCode, characterId, destination);

            expect(mockServer.to).not.toHaveBeenCalled();
        });
    });

    describe('getActionsAvailable', () => {
        it('should emit possible actions if player can continue turn', async () => {
            jest.spyOn(gameDataService, 'getActivePlayer');
            jest.spyOn(actionService, 'isActionPossible').mockReturnValue([{ x: 1, y: 1 }]);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths');
            jest.spyOn(service, 'verifyPlayerCanContinueTurn').mockReturnValue(true);

            await service.getActionsAvailable(mockServer as Server, accessCode);

            expect(mockServer.to).toHaveBeenCalledWith(MOCK_CHARACTER_1.socketId);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PossibleActions, {
                actionTab: [{ x: 1, y: 1 }],
                possibleMoves: [
                    { x: 1, y: 1 },
                    { x: 2, y: 2 },
                ],
            });
        });

        it('should end the turn if player cannot continue turn', async () => {
            jest.spyOn(gameDataService, 'getActivePlayer');
            jest.spyOn(actionService, 'isActionPossible').mockReturnValue([]);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths');
            jest.spyOn(service, 'verifyPlayerCanContinueTurn').mockReturnValue(false);

            await service.getActionsAvailable(mockServer as Server, accessCode);

            expect(turnManagementService.endTurn).toHaveBeenCalledWith(mockServer, accessCode);
        });
    });
    describe('emitDelay', () => {
        it('should resolve after the specified delay', async () => {
            const delay = 1000;
            const start = Date.now();

            const promise = service.emitDelay(delay);
            jest.advanceTimersByTime(delay);
            await promise;

            const end = Date.now();
            expect(end - start).toBeGreaterThanOrEqual(delay);
        });
    });
    describe('verifyPlayerCanContinueTurn', () => {
        it('should return true if player has actions left or movement left', () => {
            const actionTab = [{ x: 1, y: 1 }];
            const playerTurn = { actionsLeft: 1, movementLeft: 5 } as Character;

            const result = service.verifyPlayerCanContinueTurn(actionTab, playerTurn);

            expect(result).toBe(true);
        });

        it('should return false if player has no actions or movement left', () => {
            const actionTab = [];
            const playerTurn = { actionsLeft: 0, movementLeft: 0 } as Character;

            const result = service.verifyPlayerCanContinueTurn(actionTab, playerTurn);

            expect(result).toBe(false);
        });
    });
    it('should Emit PlayerList', () => {
        service.emitPlayerList(accessCode, mockServer as Server);
        expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.UpdatePlayerList, gameDataService.getPlayerList(accessCode));
    });
});
