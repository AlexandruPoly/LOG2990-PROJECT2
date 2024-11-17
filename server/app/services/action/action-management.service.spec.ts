import { MOCK_CHARACTER_1, MOCK_CHARACTER_3 } from '@app/mocks/mock-character';
import { MOCK_GAME_MAP_1, MOCK_GAME_MAP_4, MOCK_REACHABLE_TILE_INFO, MOCK_TILE_1 } from '@app/mocks/mock-games';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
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
    let server: Server;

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
                        getGameMapTile: jest.fn().mockReturnValue(MOCK_TILE_1),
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
                        getItemOnTile: jest.fn(),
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

        server = {
            to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        } as unknown as Server;
    });

    describe('handleAction', () => {
        it('should call getActionsAvailable if action is performed', () => {
            const actionPosition: Coordinate = { x: 1, y: 1 };
            jest.spyOn(actionService, 'actionPerformedOn').mockReturnValue(true);
            jest.spyOn(service, 'getActionsAvailable').mockImplementation();

            service.handleAction(server, accessCode, characterId, actionPosition);

            expect(actionService.actionPerformedOn).toHaveBeenCalledWith(server, accessCode, actionPosition, expect.anything());
            expect(service.getActionsAvailable).toHaveBeenCalledWith(server, accessCode);
        });
    });

    describe('handlePlayerMoved', () => {
        it('should emit InvalidMove if destination is not reachable', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap');
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths');
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(null);

            await service.handlePlayerMoved(server, accessCode, characterId, destination);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.InvalidMove,
                sentTime: expect.any(Number),
            });
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.PlayerMoved);
        });
        it('should end turn if player falls on ice', async () => {
            const destination: Coordinate = { x: 1, y: 0 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths').mockReturnValue(null);
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(MOCK_REACHABLE_TILE_INFO);
            jest.spyOn(movementService, 'fallOnIce').mockReturnValue(true);
            jest.spyOn(service, 'emitDelay').mockImplementation(async () => Promise.resolve());
            await service.handlePlayerMoved(server, accessCode, characterId, destination);

            expect(turnManagementService.endTurn).toHaveBeenCalledWith(server, accessCode);
        });
        it('should emit playerList if player moves', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths').mockReturnValue(null);
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(MOCK_REACHABLE_TILE_INFO);
            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(1);
            jest.spyOn(movementService, 'fallOnIce').mockReturnValue(false);
            jest.spyOn(service, 'emitDelay').mockImplementation(async () => Promise.resolve());
            jest.spyOn(service, 'emitPlayerList');
            await service.handlePlayerMoved(server as Server, accessCode, characterId, destination);

            expect(service.emitPlayerList).toHaveBeenCalled();
            expect(turnManagementService.resumeTurnTimer).toHaveBeenCalled();
        });

        it('should return if gameMap is not found', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById');
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(null);

            await service.handlePlayerMoved(server as Server, accessCode, characterId, destination);

            expect(server.to).not.toHaveBeenCalled();
        });
        it('should emit ItemsOnMapChanged and call handleItemPickedUp if item is on Tile', async () => {
            const destination: Coordinate = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getPlayerById').mockReturnValue(MOCK_CHARACTER_3);
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_4);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths').mockReturnValue(null);
            jest.spyOn(movementService, 'getReachableTilePath').mockReturnValue(MOCK_REACHABLE_TILE_INFO);
            jest.spyOn(movementService, 'getMovementCostForTileType').mockReturnValue(Infinity);
            jest.spyOn(movementService, 'getItemOnTile').mockReturnValue('item');
            jest.spyOn(movementService, 'fallOnIce').mockReturnValue(false);
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(MOCK_TILE_1);
            jest.spyOn(service, 'emitDelay').mockImplementation(async () => Promise.resolve());
            jest.spyOn(service, 'handleItemPickedUp');
            await service.handlePlayerMoved(server as Server, accessCode, characterId, destination);

            expect(service.handleItemPickedUp).toHaveBeenCalled();
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.ItemsOnMapChanged, expect.anything());
            expect(turnManagementService.resumeTurnTimer).toHaveBeenCalled();
        });
    });

    describe('getActionsAvailable', () => {
        it('should emit possible actions if player can continue turn', async () => {
            jest.spyOn(gameDataService, 'getActivePlayer');
            jest.spyOn(actionService, 'isActionPossible').mockReturnValue([{ x: 1, y: 1 }]);
            jest.spyOn(movementService, 'calculateReachableTilesWithPaths');
            jest.spyOn(service, 'verifyPlayerCanContinueTurn').mockReturnValue(true);

            await service.getActionsAvailable(server, accessCode);

            expect(server.to).toHaveBeenCalledWith(MOCK_CHARACTER_1.socketId);
            expect(server.to(MOCK_CHARACTER_1.socketId).emit).toHaveBeenCalledWith(SocketEvent.PossibleActions, {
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

            await service.getActionsAvailable(server, accessCode);

            expect(turnManagementService.endTurn).toHaveBeenCalledWith(server, accessCode);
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
        service.emitPlayerList(accessCode, server);
        expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.UpdatePlayerList, gameDataService.getPlayerList(accessCode));
    });
    describe('handleItemPickedUp', () => {
        it('should handle LightSaber picked up and adjust player stats', () => {
            const itemOnTile = ItemType.LightSaber;
            MOCK_CHARACTER_1.inventory = [];
            const playerDamage = MOCK_CHARACTER_1.damage;

            service.handleItemPickedUp(accessCode, characterId, { x: 1, y: 1 }, itemOnTile);

            expect(MOCK_CHARACTER_1.damage).toBe(playerDamage + 2);
        });
        it('should handle Helmet picked up and adjust player stats', () => {
            const itemOnTile = ItemType.Helmet;
            MOCK_CHARACTER_1.inventory = [];
            const playerDefense = MOCK_CHARACTER_1.defense;

            service.handleItemPickedUp(accessCode, characterId, { x: 1, y: 1 }, itemOnTile);

            expect(MOCK_CHARACTER_1.defense).toBe(playerDefense + 2);
        });
        it('should handle HoverBoard picked up and adjust player stats', () => {
            const itemOnTile = ItemType.HoverBoard;
            MOCK_CHARACTER_1.inventory = [];
            const playerMovement = MOCK_CHARACTER_1.movementLeft;

            service.handleItemPickedUp(accessCode, characterId, { x: 1, y: 1 }, itemOnTile);

            expect(MOCK_CHARACTER_1.movementLeft).toBe(playerMovement * 2);
        });
        it('should handle item picked up when HoverBoard is in inventory and adjust player stats', () => {
            const itemOnTile = ItemType.IceSkates;
            MOCK_CHARACTER_1.inventory = [ItemType.HoverBoard];
            const playerMovement = MOCK_CHARACTER_1.movementLeft;

            service.handleItemPickedUp(accessCode, characterId, { x: 1, y: 1 }, itemOnTile);

            expect(MOCK_CHARACTER_1.movementLeft).toBe(playerMovement / 2);
        });
    });
    describe('handleItemDropped', () => {
        it('should handle LightSaber dropped and adjust player stats', () => {
            const item = ItemType.LightSaber;
            MOCK_CHARACTER_1.inventory = [ItemType.LightSaber];
            const playerDamage = MOCK_CHARACTER_1.damage;

            service.handleItemDropped(server, accessCode, MOCK_CHARACTER_1, item);

            expect(MOCK_CHARACTER_1.damage).toBe(playerDamage - 2);
        });
        it('should handle Helmet dropped and adjust player stats', () => {
            const item = ItemType.Helmet;
            MOCK_CHARACTER_1.inventory = [ItemType.Helmet];
            const playerDefense = MOCK_CHARACTER_1.defense;

            service.handleItemDropped(server, accessCode, MOCK_CHARACTER_1, item);

            expect(MOCK_CHARACTER_1.defense).toBe(playerDefense - 2);
        });
    });
});
