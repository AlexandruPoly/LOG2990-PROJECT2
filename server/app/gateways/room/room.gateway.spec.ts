import { GameMap } from '@app/interfaces/game-map';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { ActionManagementService } from '@app/services/action/action-management.service';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby/lobby-management.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { VirtualPlayerDispatchService } from '@app/services/virtual-player/virtual-player-dispatch.service';
import { Character } from '@common/character';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';
import { RoomGateway } from './room.gateway';

describe('RoomGateway', () => {
    let gateway: RoomGateway;
    let lobbyManagementService: LobbyManagementService;
    let gameViewManagementService: GameViewManagementService;
    let combatManagementService: CombatManagementService;
    let turnManagementService: TurnManagementService;
    let disconnectionManagerService: DisconnectionManagerService;
    let actionManagementService: ActionManagementService;
    let virtualPlayerDispatchService: VirtualPlayerDispatchService;
    let mockServer: Server;
    const testAccessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RoomGateway,

                {
                    provide: ActionManagementService,
                    useValue: {
                        getActionsAvailable: jest.fn(),
                        handlePlayerMoved: jest.fn(),
                        handleAction: jest.fn(),
                        handleItemDropped: jest.fn(),
                    },
                },

                {
                    provide: LobbyManagementService,
                    useValue: {
                        kickPlayer: jest.fn(),
                        createRoom: jest.fn(),
                        isRoomJoinable: jest.fn(),
                        joinRoom: jest.fn(),
                        lockRoom: jest.fn(),
                        unlockRoom: jest.fn(),
                        startGame: jest.fn(),
                        sendRoomMessage: jest.fn(),
                        selectSkin: jest.fn(),
                    },
                },
                {
                    provide: GameViewManagementService,
                    useValue: {
                        initializeGameData: jest.fn(),
                        getPlayerList: jest.fn(),
                        getPossibleMoves: jest.fn(),
                        setPlayerMove: jest.fn(),
                        getGameData: jest.fn(),
                    },
                },
                {
                    provide: CombatManagementService,
                    useValue: {
                        handleCombatStart: jest.fn(),
                        handlePlayerAttack: jest.fn(),
                        handlePlayerFlee: jest.fn(),
                    },
                },
                {
                    provide: TurnManagementService,
                    useValue: { endTurn: jest.fn(), startBreak: jest.fn() },
                },
                {
                    provide: DisconnectionManagerService,
                    useValue: { handleDisconnect: jest.fn() },
                },
                {
                    provide: VirtualPlayerDispatchService,
                    useValue: {
                        handleAddVirtualPlayer: jest.fn(),
                        handleStartTurn: jest.fn(),
                        handleDeleteVirtualPlayer: jest.fn(),
                    },
                },
            ],
        }).compile();

        gateway = module.get<RoomGateway>(RoomGateway);
        lobbyManagementService = module.get<LobbyManagementService>(LobbyManagementService);
        gameViewManagementService = module.get<GameViewManagementService>(GameViewManagementService);
        combatManagementService = module.get<CombatManagementService>(CombatManagementService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);
        disconnectionManagerService = module.get<DisconnectionManagerService>(DisconnectionManagerService);
        virtualPlayerDispatchService = module.get<VirtualPlayerDispatchService>(VirtualPlayerDispatchService);
        actionManagementService = module.get<ActionManagementService>(ActionManagementService);
        mockServer = { emit: jest.fn(), to: jest.fn().mockReturnThis() } as unknown as Server;
        gateway.server = mockServer;
    });

    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });

    describe('handleKickPlayer', () => {
        it('should call kickPlayer', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: testAccessCode, playerId: 'test-player-id' };

            gateway.handleKickPlayer(client as Socket, data);
            expect(lobbyManagementService.kickPlayer).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('handleCreateRoom', () => {
        it('should call createRoom', () => {
            const client: Partial<Socket> = {};
            const data = { maxPlayers: 4, character: { id: 'char-id' } as Character };

            gateway.handleCreateRoom(client as Socket, data);
            expect(lobbyManagementService.createRoom).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('handleIsRoomJoinable', () => {
        it('should return result from isRoomJoinable', async () => {
            const mockResult = { success: true };
            jest.spyOn(lobbyManagementService, 'isRoomJoinable').mockResolvedValue(mockResult);

            const result = await gateway.handleIsRoomJoinable({} as Socket, testAccessCode);
            expect(result).toEqual(mockResult);

            const mockIsRoomJoinable = lobbyManagementService.isRoomJoinable as jest.Mock;

            expect(mockIsRoomJoinable).toHaveBeenCalled();
            const args = mockIsRoomJoinable.mock.calls[0];
            expect(args).toContain(testAccessCode);
        });
    });

    describe('handleJoinRoom', () => {
        it('should call joinRoom', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: testAccessCode, character: { id: 'char-id' } as Character };

            gateway.handleJoinRoom(client as Socket, data);
            expect(lobbyManagementService.joinRoom).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('handleLockRoom', () => {
        it('should call lockRoom', () => {
            const client: Partial<Socket> = {};

            gateway.handleLockRoom(client as Socket, testAccessCode);
            expect(lobbyManagementService.lockRoom).toHaveBeenCalledWith(client, testAccessCode, mockServer);
        });
    });

    describe('handleUnlockRoom', () => {
        it('should call unlockRoom', () => {
            const client: Partial<Socket> = {};

            gateway.handleUnlockRoom(client as Socket, testAccessCode);
            expect(lobbyManagementService.unlockRoom).toHaveBeenCalledWith(client, testAccessCode, mockServer);
        });
    });

    describe('handleStartGame', () => {
        it('should call startGame', () => {
            const client: Partial<Socket> = {};

            gateway.handleStartGame(client as Socket, testAccessCode);
            expect(lobbyManagementService.startGame).toHaveBeenCalledWith(client, testAccessCode, mockServer);
        });
    });

    describe('roomMessage', () => {
        it('should call sendRoomMessage on LobbyManagementService', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: testAccessCode, message: 'test message', userName: 'test-user' };

            gateway.roomMessage(client as Socket, data);
            expect(lobbyManagementService.sendRoomMessage).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('gameViewInit', () => {
        it('should call initializeGameView', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: testAccessCode, gameMap: {} as GameMap };

            gateway.handleGameMapInit(client as Socket, data);
            expect(gameViewManagementService.initializeGameData).toHaveBeenCalledWith(client, testAccessCode, data.gameMap);
        });
    });

    describe('playerAttack', () => {
        it('should call handlePlayerAttack', () => {
            gateway.playerAttack({} as Socket, testAccessCode);
            expect(combatManagementService.handlePlayerAttack).toHaveBeenCalledWith(mockServer, testAccessCode);
        });
    });

    describe('playerFlee', () => {
        it('should call handlePlayerFlee', () => {
            gateway.playerFlee({} as Socket, testAccessCode);
            expect(combatManagementService.handlePlayerFlee).toHaveBeenCalledWith(mockServer, testAccessCode);
        });
    });

    describe('handleEndTurn', () => {
        it('should call handleEndTurn on TurnManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.handleEndTurn(client as Socket, testAccessCode);
            expect(turnManagementService.endTurn).toHaveBeenCalledWith(mockServer, testAccessCode);
        });
    });

    describe('handleCombatTimerExpired', () => {
        it('should call handlePlayerAttack on CombatManagementService', () => {
            const client: Partial<Socket> = {};
            const accessCode = 'test-access-code';

            gateway.handleCombatTimerExpired(client as Socket, accessCode);

            expect(combatManagementService.handlePlayerAttack).toHaveBeenCalledWith(mockServer, accessCode);
        });
    });

    describe('handleDisconnect', () => {
        it('should call handleDisconnect on DisconnectionManagerService', () => {
            const client: Partial<Socket> = {};
            gateway.handleDisconnect(client as Socket);
            expect(disconnectionManagerService.handleDisconnect).toHaveBeenCalledWith(client, mockServer);
        });
    });
    describe('handleStartFirstTurn', () => {
        it('should call startBreak on TurnManagementService', () => {
            const client: Partial<Socket> = {};

            gateway.handleStartFirstTurn(client as Socket, testAccessCode);
            expect(turnManagementService.startBreak).toHaveBeenCalledWith(mockServer, testAccessCode);
        });
    });
    describe('getActionsAvailable', () => {
        it('should call getActionsAvailable on ActionManagementService', () => {
            const client: Partial<Socket> = {};

            gateway.getActionsAvailable(client as Socket, testAccessCode);
            expect(actionManagementService.getActionsAvailable).toHaveBeenCalledWith(mockServer, testAccessCode);
        });
    });
    describe('handleAction', () => {
        it('should call handleAction on ActionManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.handleAction(client as Socket, { accessCode: 'string', destination: { x: 1, y: 1 }, character: MOCK_CHARACTER_1 });
            expect(actionManagementService.handleAction).toHaveBeenCalledWith(mockServer, 'string', MOCK_CHARACTER_1.id, { x: 1, y: 1 });
        });
    });
    describe('playerMoved', () => {
        it('should call handlePlayerMoved on ActionManagementService', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: 'test-access-code', destination: { x: 1, y: 1 }, character: MOCK_CHARACTER_1 };

            gateway.playerMoved(client as Socket, data);
            expect(actionManagementService.handlePlayerMoved).toHaveBeenCalledWith(mockServer, data.accessCode, data.character.id, data.destination);
        });
    });

    describe('afterInit', () => {
        it('should set the server in VirtualPlayerDispatchService', () => {
            gateway.afterInit();
            expect(virtualPlayerDispatchService.server).toBe(mockServer);
        });
    });

    describe('itemDropped', () => {
        it('should call handleItemDropped on ActionManagementService', () => {
            const client: Partial<Socket> = {};
            const data = {
                accessCode: 'test-access-code',
                character: MOCK_CHARACTER_1,
                item: 'test-item',
            };

            gateway.itemDropped(client as Socket, data);

            expect(actionManagementService.handleItemDropped).toHaveBeenCalledWith(mockServer, data.accessCode, data.character, data.item);
        });
    });
});
