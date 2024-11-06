import { ServerMessage } from '@app/const/const-message';
import { mockAdminService } from '@app/mocks/mock-admin-service';
import { MOCK_CHARACTER_1, MOCK_PLAYER_ID } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { MOCK_ROOM } from '@app/mocks/mock-room';
import { MOCK_ROOM_ACCESS_CODE, mockRoomService } from '@app/mocks/mock-room-service';
import { mockServer } from '@app/mocks/mock-server';
import { mockSocket } from '@app/mocks/mock-socket';
import { AdminService } from '@app/services/admin/admin.service';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { TimeService } from '@app/services/time/time.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';

describe('LobbyManagementService', () => {
    let service: LobbyManagementService;
    let lobbyService: LobbyService;
    let adminService: AdminService;
    let gameViewService: GameViewService;
    let timeService: TimeService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LobbyManagementService,
                {
                    provide: LobbyService,
                    useValue: mockRoomService,
                },
                {
                    provide: AdminService,
                    useValue: mockAdminService,
                },
                {
                    provide: GameViewService,
                    useValue: { setPlayerList: jest.fn(), findSpawnPoint: jest.fn(), removeRemainingSpawnPoint: jest.fn(), getGameMap: jest.fn() },
                },
                {
                    provide: TimeService,
                    useValue: { getCurrentTime: jest.fn().mockReturnValue(new Date()) },
                },
                {
                    provide: DisconnectionManagerService,
                    useValue: {
                        handleDisconnect: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<LobbyManagementService>(LobbyManagementService);
        lobbyService = module.get<LobbyService>(LobbyService);
        adminService = module.get<AdminService>(AdminService);
        gameViewService = module.get<GameViewService>(GameViewService);
        timeService = module.get<TimeService>(TimeService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('kickPlayer', () => {
        it('should call server methods to kick player if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id' } as unknown as Socket;

            service.kickPlayer(client, { accessCode: MOCK_ROOM_ACCESS_CODE, playerId: MOCK_PLAYER_ID }, mockServer);

            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.KickPlayer, MOCK_PLAYER_ID);
            expect(mockServer.to).toHaveBeenCalledWith('player-socket-id');
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerKicked, ServerMessage.PlayerKickedMessage);
        });

        it('should emit AdminFailed if kickPlayer fails', () => {
            jest.spyOn(adminService, 'kickPlayer').mockReturnValue({ success: false });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.kickPlayer(client, { accessCode: MOCK_ROOM_ACCESS_CODE, playerId: MOCK_PLAYER_ID }, mockServer);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, ServerMessage.PlayerNotFound);
        });
    });

    describe('createRoom', () => {
        it('should create room and emit events if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', join: jest.fn(), emit: jest.fn() } as unknown as Socket;

            service.createRoom(client, { maxPlayers: 4, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.join).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(client.emit).toHaveBeenCalledWith(SocketEvent.RoomCreated, MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerJoined, ['player1', 'player2']);
        });

        it('should emit AdminFailed if room creation fails', () => {
            jest.spyOn(lobbyService, 'createRoomWithAdmin').mockReturnValue({ room: null, success: false });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.createRoom(client, { maxPlayers: 4, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, ServerMessage.RoomCreationFailed);
        });
    });

    describe('isRoomJoinable', () => {
        it('should return the result from roomService.isRoomJoinable', () => {
            const result = service.isRoomJoinable(MOCK_ROOM_ACCESS_CODE);
            expect(result).toEqual({ success: true });
            expect(lobbyService.isRoomJoinable).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
        });
    });

    describe('joinRoom', () => {
        it('should add player to room and emit events', () => {
            const client = { ...mockSocket, id: 'player-socket-id', join: jest.fn() } as unknown as Socket;

            jest.spyOn(lobbyService, 'addPlayerToRoom').mockReturnValue(true);
            jest.spyOn(lobbyService, 'getPlayersInRoom').mockReturnValue([{ ...MOCK_CHARACTER_1, socketId: 'player-socket-id' }]);

            service.joinRoom(client, { accessCode: MOCK_ROOM_ACCESS_CODE, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.join).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(lobbyService.addPlayerToRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE, {
                ...MOCK_CHARACTER_1,
                socketId: 'player-socket-id',
                isAdmin: false,
            });
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.PlayerJoined, [{ ...MOCK_CHARACTER_1, socketId: 'player-socket-id' }]);
        });
    });

    describe('lockRoom', () => {
        it('should lock the room and emit events', () => {
            const client = { ...mockSocket, id: 'admin-socket-id' } as unknown as Socket;

            service.lockRoom(client, MOCK_ROOM_ACCESS_CODE, mockServer);

            expect(lobbyService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.lockRoom).toHaveBeenCalledWith('admin-id', MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.RoomLocked, ServerMessage.RoomLocked);
        });
    });

    describe('unlockRoom', () => {
        it('should unlock the room and emit events if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.unlockRoom(client, MOCK_ROOM_ACCESS_CODE, mockServer);

            expect(lobbyService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.unlockRoom).toHaveBeenCalledWith('admin-id', MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.RoomUnlocked, ServerMessage.RoomUnlocked);
        });

        it('should emit AdminFailed if unlocking the room fails', () => {
            jest.spyOn(adminService, 'unlockRoom').mockReturnValue({ success: false, reason: 'Test failure reason' });
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.unlockRoom(client, MOCK_ROOM_ACCESS_CODE, mockServer);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, 'Test failure reason');
        });
    });

    describe('startGame', () => {
        it('should start the game and emit the GameStarted event', () => {
            const accessCode = MOCK_ROOM.accessCode;
            const adminSocketId = 'admin-socket-id';
            const adminId = 'admin-id';
            const client = { id: adminSocketId, emit: jest.fn(), join: jest.fn() } as unknown as Socket;
            const server = {
                to: jest.fn().mockReturnThis(),
                emit: jest.fn(),
            } as unknown as Server;

            (lobbyService.getRoom as jest.Mock).mockImplementation((code: string) => {
                if (code === accessCode) {
                    return MOCK_ROOM;
                }
                return undefined;
            });

            (lobbyService.getPlayerIdBySocketId as jest.Mock).mockReturnValue(adminId);
            (adminService.startGame as jest.Mock).mockReturnValue({ success: true });
            (lobbyService.assignSpawnPointsToPlayers as jest.Mock).mockReturnValue([{ x: 0, y: 0 } as Coordinate]);
            (gameViewService.findSpawnPoint as jest.Mock).mockReturnValue([{ x: 0, y: 0 } as Coordinate]);
            (gameViewService.setPlayerList as jest.Mock).mockImplementation();
            (gameViewService.getGameMap as jest.Mock).mockReturnValue(MOCK_GAME_1);

            service.startGame(client, accessCode, server);

            expect(lobbyService.getPlayerIdBySocketId).toHaveBeenCalledWith(adminSocketId);
            expect(adminService.startGame).toHaveBeenCalledWith(adminId, accessCode);
            expect(lobbyService.assignSpawnPointsToPlayers).toHaveBeenCalledWith(accessCode, [{ x: 0, y: 0 }]);
            expect(gameViewService.findSpawnPoint).toHaveBeenCalledWith(accessCode);
            expect(gameViewService.setPlayerList).toHaveBeenCalledWith(accessCode, MOCK_ROOM.players);
            expect(MOCK_ROOM.isStarted).toBe(true);

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.GameStarted, {
                playerList: MOCK_ROOM.players,
                gameMap: MOCK_GAME_1,
            });
        });

        it('should emit AdminFailed event if game start fails', () => {
            const accessCode = MOCK_ROOM.accessCode;
            const adminSocketId = 'admin-socket-id';
            const adminId = 'admin-id';
            const client = { id: adminSocketId, emit: jest.fn(), join: jest.fn() } as unknown as Socket;
            const server = { to: jest.fn() } as unknown as Server;

            (lobbyService.getPlayerIdBySocketId as jest.Mock).mockReturnValue(adminId);
            (adminService.startGame as jest.Mock).mockReturnValue({ success: false, reason: 'Some error' });

            service.startGame(client, accessCode, server);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, 'Some error');
        });
    });

    describe('sendRoomMessage', () => {
        it('should send a room message with the player name', () => {
            const client = { id: 'player-socket-id' } as unknown as Socket;
            const data = { accessCode: MOCK_ROOM_ACCESS_CODE, message: 'Hello World!' };
            const playerData = { accessCode: MOCK_ROOM_ACCESS_CODE, playerId: MOCK_PLAYER_ID, playerName: 'TestPlayer' };

            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue("0");

            service.sendRoomMessage(client, data, mockServer);

            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to(MOCK_ROOM_ACCESS_CODE).emit).toHaveBeenCalledWith(SocketEvent.RoomMessage, {
                message: data.message,
                sentTime: "0",
                userName: 'TestPlayer',
            });
        });

        it('should send a room message with username "Unknown" if player data is not found', () => {
            const client = { id: 'unknown-socket-id' } as unknown as Socket;
            const data = { accessCode: MOCK_ROOM_ACCESS_CODE, message: 'Hello!' };

            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(null);
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue("0");

            service.sendRoomMessage(client, data, mockServer);

            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to(MOCK_ROOM_ACCESS_CODE).emit).toHaveBeenCalledWith(SocketEvent.RoomMessage, {
                message: data.message,
                sentTime: "0",
                userName: 'Unknown',
            });
        });
    });

    describe('handleDisconnectLobby', () => {
        let mockServer: Server;
    
        beforeEach(() => {
            jest.clearAllMocks();
            mockServer = {
                to: jest.fn().mockReturnThis(),
                emit: jest.fn(),
                in: jest.fn().mockReturnThis(),
                socketsLeave: jest.fn(),
            } as unknown as Server;
        });
    
        it('should handle disconnect for organizer and delete room', () => {
            const client = { id: 'organizer-socket-id' } as unknown as Socket;
            const accessCode = MOCK_ROOM_ACCESS_CODE;
            const playerData = { accessCode, playerId: MOCK_PLAYER_ID, playerName: 'Organizer' };
            const room = { ...MOCK_ROOM, organizerId: MOCK_PLAYER_ID };
    
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);
            jest.spyOn(lobbyService, 'deleteRoom').mockImplementation();
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue("0");
    
            service.handleDisconnectLobby(client, accessCode, mockServer);
    
            expect(lobbyService.deleteRoom).toHaveBeenCalledWith(accessCode);
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.RoomDestroyed, ServerMessage.AdminLeftMessage);
            expect(mockServer.in).toHaveBeenCalledWith(accessCode);
            expect(mockServer.in(accessCode).socketsLeave).toHaveBeenCalledWith(accessCode);
        });
    
        it('should handle disconnect for non-organizer and remove player from room', () => {
            const client = { id: 'player-socket-id' } as unknown as Socket;
            const accessCode = MOCK_ROOM_ACCESS_CODE;
            const playerData = { accessCode, playerId: MOCK_PLAYER_ID, playerName: 'Player' };
            const room = { ...MOCK_ROOM, organizerId: 'other-organizer-id' };
    
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);
            jest.spyOn(lobbyService, 'removePlayerFromRoom').mockImplementation();
            jest.spyOn(lobbyService, 'getPlayersInRoom').mockReturnValue([MOCK_CHARACTER_1]);
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue("0");
    
            service.handleDisconnectLobby(client, accessCode, mockServer);
    
            expect(lobbyService.removePlayerFromRoom).toHaveBeenCalledWith(accessCode, MOCK_PLAYER_ID);
            expect(mockServer.to).toHaveBeenCalledWith(accessCode);
            expect(mockServer.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.PlayerLeft, {
                playerId: MOCK_PLAYER_ID,
                message: ServerMessage.PlayerLeftMessage,
                sentTime: "0",
                userName: 'Player',
            });
            expect(mockServer.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.PlayerList, [MOCK_CHARACTER_1]);
        });
    });
});
