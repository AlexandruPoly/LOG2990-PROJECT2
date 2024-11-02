import { ServerMessage } from '@app/const/const-message';
import { mockAdminService } from '@app/mocks/mock-admin-service';
import { MOCK_CHARACTER_1, MOCK_PLAYER_ID } from '@app/mocks/mock-character';
import { MOCK_ROOM_ACCESS_CODE, mockRoomService } from '@app/mocks/mock-room-service';
import { mockServer } from '@app/mocks/mock-server';
import { mockSocket } from '@app/mocks/mock-socket';
import { AdminService } from '@app/services/admin/admin.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Socket } from 'socket.io';
import { LobbyManagementService } from './lobby-management.service';

describe('LobbyManagementService', () => {
    let service: LobbyManagementService;
    let roomService: RoomService;
    let adminService: AdminService;
    let gameViewService: GameViewService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LobbyManagementService,
                {
                    provide: RoomService,
                    useValue: mockRoomService,
                },
                {
                    provide: AdminService,
                    useValue: mockAdminService,
                },
                {
                    provide: GameViewService,
                    useValue: { setPlayerList: jest.fn(), findSpawnPoint: jest.fn() },
                },
                {
                    provide: PlayerService,
                    useValue: { handlePlayerDisconnect: jest.fn() },
                },
                {
                    provide: TimeService,
                    useValue: { getCurrentTime: jest.fn().mockReturnValue(new Date()) },
                },
            ],
        }).compile();

        service = module.get<LobbyManagementService>(LobbyManagementService);
        roomService = module.get<RoomService>(RoomService);
        adminService = module.get<AdminService>(AdminService);
        gameViewService = module.get<GameViewService>(GameViewService);
        module.get<TimeService>(TimeService);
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
            jest.spyOn(roomService, 'createRoomWithAdmin').mockReturnValue({ room: null, success: false });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.createRoom(client, { maxPlayers: 4, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, ServerMessage.RoomCreationFailed);
        });
    });

    describe('isRoomJoinable', () => {
        it('should return the result from roomService.isRoomJoinable', () => {
            const result = service.isRoomJoinable(MOCK_ROOM_ACCESS_CODE);
            expect(result).toEqual({ success: true });
            expect(roomService.isRoomJoinable).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
        });
    });

    describe('joinRoom', () => {
        it('should add player to room and emit events', () => {
            const client = { ...mockSocket, id: 'player-socket-id', join: jest.fn() } as unknown as Socket;

            // Mock return values for addPlayerToRoom and getPlayersInRoom
            jest.spyOn(roomService, 'addPlayerToRoom').mockReturnValue(true);
            jest.spyOn(roomService, 'getPlayersInRoom').mockReturnValue([{ ...MOCK_CHARACTER_1, socketId: 'player-socket-id' }]);

            service.joinRoom(client, { accessCode: MOCK_ROOM_ACCESS_CODE, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.join).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(roomService.addPlayerToRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE, {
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

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.lockRoom).toHaveBeenCalledWith('admin-id', MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.RoomLocked, ServerMessage.RoomLocked);
        });
    });

    describe('unlockRoom', () => {
        it('should unlock the room and emit events if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.unlockRoom(client, MOCK_ROOM_ACCESS_CODE, mockServer);

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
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
        it("devrait démarrer le jeu et émettre l'événement GameStarted", () => {
            const accessCode = 'TEST123';
            const adminSocketId = 'admin-socket-id';
            const adminId = 'admin-id';
            const client = { id: adminSocketId, emit: jest.fn(), join: jest.fn() } as unknown as Socket;
            const server = mockServer;

            (roomService.getPlayerIdBySocketId as jest.Mock).mockReturnValue(adminId);
            (adminService.startGame as jest.Mock).mockReturnValue({ success: true });
            (roomService.assignSpawnPointsToPlayers as jest.Mock).mockImplementation();
            (gameViewService.findSpawnPoint as jest.Mock).mockReturnValue([{ x: 0, y: 0 } as Coordinate]);
            (gameViewService.setPlayerList as jest.Mock).mockImplementation();
            (roomService.getPlayersInRoom as jest.Mock).mockReturnValue([]);

            service.startGame(client, accessCode, server);

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith(adminSocketId);
            expect(adminService.startGame).toHaveBeenCalledWith(adminId, accessCode);
            expect(roomService.assignSpawnPointsToPlayers).toHaveBeenCalledWith(accessCode, [{ x: 0, y: 0 }]);
            expect(gameViewService.findSpawnPoint).toHaveBeenCalledWith(accessCode);
            expect(gameViewService.setPlayerList).toHaveBeenCalledWith(accessCode, []);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.emit).toHaveBeenCalledWith(SocketEvent.GameStarted);
        });

        it('devrait émettre AdminFailed si le démarrage du jeu échoue', () => {
            const accessCode = 'TEST123';
            const adminSocketId = 'admin-socket-id';
            const adminId = 'admin-id';
            const failureReason = 'Test failure reason';
            const client = { id: adminSocketId, emit: jest.fn() } as unknown as Socket;
            const server = mockServer;

            // Mocker les méthodes utilisées
            (roomService.getPlayerIdBySocketId as jest.Mock).mockReturnValue(adminId);
            (adminService.startGame as jest.Mock).mockReturnValue({ success: false, reason: failureReason });

            service.startGame(client, accessCode, server);

            expect(client.emit).toHaveBeenCalledWith(SocketEvent.AdminFailed, failureReason);
        });
    });
});
