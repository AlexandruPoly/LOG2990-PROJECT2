import { Test, TestingModule } from '@nestjs/testing';
import { LobbyManagementService } from './lobby-management.service';
import { RoomService } from '@app/services/room/room.service';
import { AdminService } from '@app/services/admin/admin.service';
import { Socket } from 'socket.io';
import { mockSocket } from '@app/mocks/mock-socket';
import { mockRoomAccessCode, mockRoomService } from '@app/mocks/mock-room-service';
import { MOCK_CHARACTER_1, mockPlayerId } from '@app/mocks/mock-character';

import { mockServer } from '@app/mocks/mock-server';
import { mockSocketEvents } from '@app/mocks/mock-socket-events';

import { mockAdminService } from '@app/mocks/mock-admin-service';
import { ServerMessage } from '@app/const/const-message';

describe('LobbyManagementService', () => {
    let service: LobbyManagementService;
    let roomService: RoomService;
    let adminService: AdminService;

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
            ],
        }).compile();

        service = module.get<LobbyManagementService>(LobbyManagementService);
        roomService = module.get<RoomService>(RoomService);
        adminService = module.get<AdminService>(AdminService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('kickPlayer', () => {
        it('should call server methods to kick player if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id' } as unknown as Socket;

            service.kickPlayer(client, { accessCode: mockRoomAccessCode, playerId: mockPlayerId }, mockServer);

            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.kickPlayer, mockPlayerId);
            expect(mockServer.to).toHaveBeenCalledWith('player-socket-id');
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.playerKicked, ServerMessage.PlayerKickedMessage);
        });

        it('should emit AdminFailed if kickPlayer fails', () => {
            jest.spyOn(adminService, 'kickPlayer').mockReturnValue({ success: false });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.kickPlayer(client, { accessCode: mockRoomAccessCode, playerId: mockPlayerId }, mockServer);

            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.adminFailed, ServerMessage.PlayerNotFound);
        });
    });

    describe('createRoom', () => {
        it('should create room and emit events if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', join: jest.fn(), emit: jest.fn() } as unknown as Socket;

            service.createRoom(client, { maxPlayers: 4, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.join).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.roomCreated, mockRoomAccessCode);
            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.playerJoined, ['player1', 'player2']);
        });

        it('should emit AdminFailed if room creation fails', () => {
            jest.spyOn(roomService, 'createRoomWithAdmin').mockReturnValue({ room: null, success: false });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.createRoom(client, { maxPlayers: 4, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.adminFailed, ServerMessage.RoomCreationFailed);
        });
    });

    describe('isRoomJoinable', () => {
        it('should return the result from roomService.isRoomJoinable', () => {
            const result = service.isRoomJoinable(mockRoomAccessCode);
            expect(result).toEqual({ success: true });
            expect(roomService.isRoomJoinable).toHaveBeenCalledWith(mockRoomAccessCode);
        });
    });

    describe('joinRoom', () => {
        it('should add player to room and emit events', () => {
            const client = { ...mockSocket, id: 'player-socket-id', join: jest.fn() } as unknown as Socket;

            service.joinRoom(client, { accessCode: mockRoomAccessCode, character: MOCK_CHARACTER_1 }, mockServer);

            expect(client.join).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(roomService.addPlayerToRoom).toHaveBeenCalledWith(mockRoomAccessCode, {
                ...MOCK_CHARACTER_1,
                socketId: 'player-socket-id',
                isAdmin: false,
            });
            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.playerJoined, ['player1', 'player2']);
        });
    });

    describe('lockRoom', () => {
        it('should lock the room and emit events', () => {
            const client = { ...mockSocket, id: 'admin-socket-id' } as unknown as Socket;

            service.lockRoom(client, mockRoomAccessCode, mockServer);

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.lockRoom).toHaveBeenCalledWith('admin-id', mockRoomAccessCode);
            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.roomLocked, ServerMessage.RoomLocked);
        });
    });

    describe('unlockRoom', () => {
        it('should unlock the room and emit events if successful', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.unlockRoom(client, mockRoomAccessCode, mockServer);

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.unlockRoom).toHaveBeenCalledWith('admin-id', mockRoomAccessCode);
            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.roomUnlocked, ServerMessage.RoomUnlocked);
        });

        it('should emit AdminFailed if unlocking the room fails', () => {
            jest.spyOn(adminService, 'unlockRoom').mockReturnValue({ success: false, reason: 'Test failure reason' });
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.unlockRoom(client, mockRoomAccessCode, mockServer);

            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.adminFailed, 'Test failure reason');
        });
    });

    describe('startGame', () => {
        it('should start the game and emit GameStarted event', () => {
            const client = { ...mockSocket, id: 'admin-socket-id', emit: jest.fn() } as unknown as Socket;

            service.startGame(client, mockRoomAccessCode, mockServer);

            expect(roomService.getPlayerIdBySocketId).toHaveBeenCalledWith('admin-socket-id');
            expect(adminService.startGame).toHaveBeenCalledWith('admin-id', mockRoomAccessCode);
            expect(mockServer.to).toHaveBeenCalledWith(mockRoomAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(mockSocketEvents.gameStarted);
        });

        it('should emit AdminFailed if starting the game fails', () => {
            jest.spyOn(adminService, 'startGame').mockReturnValue({ success: false, reason: 'Test failure reason' });
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.startGame(client, mockRoomAccessCode, mockServer);

            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.adminFailed, 'Test failure reason');
        });
    });
});
