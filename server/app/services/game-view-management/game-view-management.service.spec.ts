import { GameMap } from '@app/interfaces/game-map';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { mockSocket } from '@app/mocks/mock-socket';
import { ActionService } from '@app/services/action/action.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimeService } from '@app/services/time/time.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { Test, TestingModule } from '@nestjs/testing';
import { Socket } from 'socket.io';
import { GameViewManagementService } from './game-view-management.service';
import { ReachableTileInfo } from '@common/reachable-tile-info';

describe('GameViewManagementService', () => {
    let service: GameViewManagementService;
    let gameViewService: GameViewService;
    const accessCode = 'test-access-code';
    const characterId = 'character1';
    const mockCharacter: Character = { ...MOCK_CHARACTER_1 };
    const mockPlayerList: Character[] = [{ ...MOCK_CHARACTER_1, id: 'player1' }, { ...MOCK_CHARACTER_1, id: 'player2' }];
    const mockReachableTileInfo: ReachableTileInfo[] = [{ coordinate: { x: 1, y: 1 }, path: [{ x: 1, y: 1 }], cost: 1 }];
    const mockSocketInstance = mockSocket as Socket;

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
                        getActivePlayerId: jest.fn().mockReturnValue(characterId), // Added getActivePlayerId mock
                        deleteGame: jest.fn(),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        calculateReachableTilesWithPaths: jest.fn().mockResolvedValue(mockReachableTileInfo),
                        getMovementCostForTileType: jest.fn().mockReturnValue(1),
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
            ],
        }).compile();

        service = module.get<GameViewManagementService>(GameViewManagementService);
        gameViewService = module.get<GameViewService>(GameViewService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('getGameDatas', () => {
        it('should emit game map data to the specified access code', () => {
            const server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as any;
            service.getGameDatas(mockSocketInstance, server, accessCode);

            expect(gameViewService.getGameMap).toHaveBeenCalledWith(accessCode);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.GetGameData, MOCK_GAME_1);
        });
    });

    describe('getPlayerList', () => {
        it('should emit the player list to the specified access code', () => {
            const server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as any;
            service.getPlayerList(accessCode, server);

            expect(gameViewService.getPlayerList).toHaveBeenCalledWith(accessCode);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.PlayerList, mockPlayerList);
        });
    });

    describe('getPossibleMoves', () => {
        it('should emit possible actions and moves for a character', async () => {
            const client = { emit: jest.fn() } as any;
            const characterId = 'player1';
            
            const actionTab = [{ x: 0, y: 1 }, { x: 1, y: 2 }];
    
            jest.spyOn(service['actionService'], 'isActionPossible').mockReturnValue(actionTab);
            jest.spyOn(service['movementService'], 'calculateReachableTilesWithPaths').mockResolvedValue(mockReachableTileInfo);
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({
                ...mockCharacter,
                position: { x: 0, y: 0 },
                movementLeft: 5,
            });
    
            await service.getPossibleMoves(client, accessCode, characterId);
    
            expect(client.emit).toHaveBeenCalledWith(SocketEvent.possibleActions, actionTab);
            expect(client.emit).toHaveBeenCalledWith(SocketEvent.GetPossibleMoves, mockReachableTileInfo);
        });
    });

    describe('setPlayerMove', () => {
        it('should emit invalid move if destination is unreachable', async () => {
            const client = { id: 'socket1', emit: jest.fn() } as any;
            const server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as any;
            const destination: Coordinate = { x: 5, y: 5 };

            jest.spyOn(service['movementService'], 'calculateReachableTilesWithPaths').mockResolvedValue([]); // No reachable moves
            jest.spyOn(gameViewService, 'getPlayerById').mockReturnValue({ ...mockCharacter, name: 'PlayerOne', position: { x: 0, y: 0 }, speed: 3 });

            await service.setPlayerMove(client, server, accessCode, characterId, destination);

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: 'PlayerOne',
                message: LogMessage.InvalidMove,
                sentTime: expect.anything(),
                is2PlayersToShow: true,
            });
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.PlayerMoved);
        });
    });

    describe('handleDisconnectGameView', () => {
        it('should handle player exit and delete game if only one player remains', () => {
            const client = { id: 'socket1' } as any;
            const server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as any;
            const playerData = { ...mockCharacter, id: 'player1' };

            jest.spyOn(gameViewService, 'getPlayerBySocketId').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue([playerData]);
            jest.spyOn(gameViewService, 'deleteGame').mockImplementation();

            service.handleDisconnectGameView(client, accessCode, server);

            expect(gameViewService.getPlayerBySocketId).toHaveBeenCalledWith(accessCode, client.id);
            expect(gameViewService.deleteGame).toHaveBeenCalledWith(accessCode, server);
        });

        it('should handle player exit and emit remaining players if more than one player remains', () => {
            const client = { id: 'socket2' } as any;
            const server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as any;
            const playerData = { ...mockCharacter, id: 'player2' };
            const remainingPlayers = [mockCharacter, playerData];

            jest.spyOn(gameViewService, 'getPlayerBySocketId').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue(remainingPlayers);

            service.handleDisconnectGameView(client, accessCode, server);

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.PlayerList, remainingPlayers);
        });
    });
});
