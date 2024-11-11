import { END_GAME_DURATION } from '@app/const/const-values';
import { GameMap } from '@app/interfaces/game-map';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';
import { RoomGateway } from './room.gateway';

describe('RoomGateway', () => {
    let gateway: RoomGateway;
    let timerService: TimerService;
    let lobbyManagementService: LobbyManagementService;
    let gameViewManagementService: GameViewManagementService;
    let combatManagementService: CombatManagementService;
    let turnManagementService: TurnManagementService;
    let disconnectionManagerService: DisconnectionManagerService;
    let actionService: ActionService;
    let mockServer: Server;
    const testAccessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RoomGateway,
                {
                    provide: ActionService,
                    useValue: {
                        isActionPossible: jest.fn(),
                        actionPerformedOn: jest.fn(),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        startTurnTimer: jest.fn(),
                        stopTimer: jest.fn(),
                        resumeTimer: jest.fn(),
                        startBreakTimer: jest.fn(),
                        startEndGameTimer: jest.fn(),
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
                    },
                },
                {
                    provide: GameViewManagementService,
                    useValue: {
                        initializeGameData: jest.fn(),
                        getPlayerList: jest.fn(),
                        getPossibleMoves: jest.fn(),
                        setPlayerMove: jest.fn(),
                        getGameDatas: jest.fn(),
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
                    useValue: { handleStartTurn: jest.fn(), handleEndTurn: jest.fn(), handleStartBreak: jest.fn() },
                },
                {
                    provide: DisconnectionManagerService,
                    useValue: { handleDisconnect: jest.fn() },
                },
            ],
        }).compile();

        gateway = module.get<RoomGateway>(RoomGateway);
        timerService = module.get<TimerService>(TimerService);
        lobbyManagementService = module.get<LobbyManagementService>(LobbyManagementService);
        gameViewManagementService = module.get<GameViewManagementService>(GameViewManagementService);
        combatManagementService = module.get<CombatManagementService>(CombatManagementService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);
        disconnectionManagerService = module.get<DisconnectionManagerService>(DisconnectionManagerService);
        actionService = module.get<ActionService>(ActionService);
        mockServer = { emit: jest.fn(), to: jest.fn().mockReturnThis() } as unknown as Server;
        gateway.server = mockServer;
    });

    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });

    describe('handleStartTurnTimer', () => {
        it('should call startTurnTimer with access code', () => {
            gateway.handleStartTurnTimer({} as Socket, testAccessCode);
            expect(timerService.startTurnTimer).toHaveBeenCalledWith(testAccessCode, mockServer);
        });
    });

    describe('handleStopTurnTimer', () => {
        it('should call stopTimer with access code', () => {
            gateway.handleStopTurnTimer({} as Socket, testAccessCode);
            expect(timerService.stopTimer).toHaveBeenCalledWith(testAccessCode);
        });
    });

    describe('handleResumeTimer', () => {
        it('should call resumeTimer with access code', () => {
            gateway.handleResumeTimer({} as Socket, testAccessCode);
            expect(timerService.resumeTimer).toHaveBeenCalledWith(testAccessCode, mockServer);
        });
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

            gateway.gameViewInit(client as Socket, data);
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

    describe('handleStartTurn', () => {
        it('should call handleStartTurn on TurnManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.handleStartTurn(client as Socket, testAccessCode);
            expect(turnManagementService.handleStartTurn).toHaveBeenCalledWith(client, mockServer, testAccessCode);
        });
    });

    describe('handleEndTurn', () => {
        it('should call handleEndTurn on TurnManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.handleEndTurn(client as Socket, testAccessCode);
            expect(turnManagementService.handleEndTurn).toHaveBeenCalledWith(client, mockServer, testAccessCode);
        });
    });

    describe('handleStartBreak', () => {
        it('should call handleStartBreak on TurnManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.handleStartBreak(client as Socket, testAccessCode);
            expect(turnManagementService.handleStartBreak).toHaveBeenCalledWith(client, mockServer, testAccessCode);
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

    describe('playerList', () => {
        it('should call getPlayerList on GameViewManagementService', () => {
            const client: Partial<Socket> = {};
            gateway.playerList(client as Socket, testAccessCode);
            expect(gameViewManagementService.getPlayerList).toHaveBeenCalledWith(testAccessCode, mockServer);
        });
    });

    describe('getPossibleMoves', () => {
        it('should call getPossibleMoves on GameViewManagementService', () => {
            const client: Partial<Socket> = {};
            const character: Character = { id: 'char-id' } as Character;
            const data = { accessCode: testAccessCode, character, isActionLeft: true };

            gateway.getPossibleMoves(client as Socket, data);
            expect(gameViewManagementService.getPossibleMoves).toHaveBeenCalledWith(
                client,
                testAccessCode,
                gateway.server,
                character.id,
                data.isActionLeft,
            );
        });
    });

    describe('playerMoves', () => {
        it('should call setPlayerMove on GameViewManagementService', () => {
            const client: Partial<Socket> = {};
            const character: Character = { id: 'char-id' } as Character;
            const destination: Coordinate = { x: 5, y: 10 };
            const data = { accessCode: testAccessCode, character, destination };

            gateway.playerMoves(client as Socket, data);
            expect(gameViewManagementService.setPlayerMove).toHaveBeenCalledWith(client, mockServer, testAccessCode, character.id, destination);
        });
    });

    describe('handleDisconnect', () => {
        it('should call handleDisconnect on DisconnectionManagerService', () => {
            const client: Partial<Socket> = {};
            gateway.handleDisconnect(client as Socket);
            expect(disconnectionManagerService.handleDisconnect).toHaveBeenCalledWith(client, mockServer);
        });
    });

    describe('actionClicked', () => {
        it('should call actionPerformedOn on ActionService with the correct arguments', () => {
            const client: Partial<Socket> = {};
            const data = {
                accessCode: 'test-access-code',
                destination: { x: 10, y: 20 } as Coordinate,
                character: { id: 'char-id', name: 'Test Character' } as Character,
            };

            gateway.actionClicked(client as Socket, data);

            expect(actionService.actionPerformedOn).toHaveBeenCalledWith(mockServer, data.accessCode, data.destination, data.character);
        });
    });

    describe('gameEnded', () => {
        it('should call startEndGameTimer on TimerService with correct parameters', () => {
            const client: Partial<Socket> = {};
            gateway.gameEnded(client as Socket, testAccessCode);

            expect(timerService.startEndGameTimer).toHaveBeenCalledWith(testAccessCode, mockServer, END_GAME_DURATION);
        });
    });
});
