import { Test, TestingModule } from '@nestjs/testing';
import { RoomGateway } from './room.gateway';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { ChatLogManagementService } from '@app/services/chat-log-management/chat-log-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { SocketDisconnectManagementService } from '@app/services/socket-disconnect-management/socket-disconnect-management.service';
import { Server, Socket } from 'socket.io';
import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';

describe('RoomGateway', () => {
    let gateway: RoomGateway;
    let timerManagementService: TimerManagementService;
    let lobbyManagementService: LobbyManagementService;
    let chatLogManagementService: ChatLogManagementService;
    let gameViewManagementService: GameViewManagementService;
    let combatManagementService: CombatManagementService;
    let socketDisconnectManagementService: SocketDisconnectManagementService;
    let mockServer: Server;
    let turnManagementService: TurnManagementService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RoomGateway,
                {
                    provide: TimerManagementService,
                    useValue: { startTurnTimer: jest.fn() },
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
                    },
                },
                {
                    provide: ChatLogManagementService,
                    useValue: { sendRoomMessage: jest.fn() },
                },
                {
                    provide: GameViewManagementService,
                    useValue: { initializeGameView: jest.fn() },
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
                    provide: SocketDisconnectManagementService,
                    useValue: { handleDisconnect: jest.fn() },
                },
                {
                    provide: TurnManagementService,
                    useValue: { handleStartTurn: jest.fn(), handleEndTurn: jest.fn() },
                },
            ],
        }).compile();

        gateway = module.get<RoomGateway>(RoomGateway);
        timerManagementService = module.get<TimerManagementService>(TimerManagementService);
        lobbyManagementService = module.get<LobbyManagementService>(LobbyManagementService);
        chatLogManagementService = module.get<ChatLogManagementService>(ChatLogManagementService);
        gameViewManagementService = module.get<GameViewManagementService>(GameViewManagementService);
        combatManagementService = module.get<CombatManagementService>(CombatManagementService);
        socketDisconnectManagementService = module.get<SocketDisconnectManagementService>(SocketDisconnectManagementService);
        mockServer = { emit: jest.fn() } as unknown as Server;
        gateway.server = mockServer;
    });

    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });

    describe('handleStartTimer', () => {
        it('should call startTimer', () => {
            gateway.handleStartTurnTimer();
            expect(timerManagementService.startTurnTimer).toHaveBeenCalledWith(mockServer);
        });
    });

    describe('handleKickPlayer', () => {
        it('should call kickPlayer', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: 'test-access-code', playerId: 'test-player-id' };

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
        it('should return result from isRoomJoinable', () => {
            const accessCode = 'test-access-code';
            const mockResult = { success: true };

            jest.spyOn(lobbyManagementService, 'isRoomJoinable').mockReturnValue(mockResult);

            const result = gateway.handleIsRoomJoinable({} as Socket, accessCode);
            expect(result).toBe(mockResult);
            expect(lobbyManagementService.isRoomJoinable).toHaveBeenCalledWith(accessCode);
        });
    });

    describe('handleJoinRoom', () => {
        it('should call joinRoom', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: 'test-access-code', character: { id: 'char-id' } as Character };

            gateway.handleJoinRoom(client as Socket, data);
            expect(lobbyManagementService.joinRoom).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('handleLockRoom', () => {
        it('should call lockRoom', () => {
            const client: Partial<Socket> = {};
            const accessCode = 'test-access-code';

            gateway.handleLockRoom(client as Socket, accessCode);
            expect(lobbyManagementService.lockRoom).toHaveBeenCalledWith(client, accessCode, mockServer);
        });
    });

    describe('handleUnlockRoom', () => {
        it('should call unlockRoom', () => {
            const client: Partial<Socket> = {};
            const accessCode = 'test-access-code';

            gateway.handleUnlockRoom(client as Socket, accessCode);
            expect(lobbyManagementService.unlockRoom).toHaveBeenCalledWith(client, accessCode, mockServer);
        });
    });

    describe('handleStartGame', () => {
        it('should call startGame', () => {
            const client: Partial<Socket> = {};
            const accessCode = 'test-access-code';

            gateway.handleStartGame(client as Socket, accessCode);
            expect(lobbyManagementService.startGame).toHaveBeenCalledWith(client, accessCode, mockServer);
        });
    });

    describe('roomMessage', () => {
        it('should call sendRoomMessage', () => {
            const client: Partial<Socket> = {};
            const data = { accessCode: 'test-access-code', message: 'test message', userName: 'test-user' };

            gateway.roomMessage(client as Socket, data);
            expect(chatLogManagementService.sendRoomMessage).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('gameViewInit', () => {
        it('should call initializeGameView', () => {
            const client: Partial<Socket> = {};
            const gameMap: Partial<GameMap> = {};

            gateway.gameViewInit(client as Socket, gameMap as GameMap);
            expect(gameViewManagementService.initializeGameView).toHaveBeenCalledWith(client, gameMap);
        });
    });

    describe('combatStart', () => {
        it('should call handleCombatStart', () => {
            const client: Partial<Socket> = {};
            const data = {
                accessCode: 'test-access-code',
                playerOne: { id: 'player-one-id' } as Character,
                playerTwo: { id: 'player-two-id' } as Character,
                gameMap: {} as GameMap,
            };

            gateway.combatStart(client as Socket, data);
            expect(combatManagementService.handleCombatStart).toHaveBeenCalledWith(client, data, mockServer);
        });
    });

    describe('playerAttack', () => {
        it('should call handlePlayerAttack', () => {
            gateway.playerAttack();
            expect(combatManagementService.handlePlayerAttack).toHaveBeenCalledWith(mockServer);
        });
    });

    describe('playerFlee', () => {
        it('should call handlePlayerFlee', () => {
            gateway.playerFlee();
            expect(combatManagementService.handlePlayerFlee).toHaveBeenCalledWith(mockServer);
        });
    });

    describe('handleDisconnect', () => {
        it('should call handleDisconnect', () => {
            const client: Partial<Socket> = {};
            gateway.handleDisconnect(client as Socket);
            expect(socketDisconnectManagementService.handleDisconnect).toHaveBeenCalledWith(client, mockServer);
        });
    });
});
