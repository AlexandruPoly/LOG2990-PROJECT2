import { Test, TestingModule } from '@nestjs/testing';
import { DisconnectionManagerService } from '@app/services/disconnection-management/disconnection-management.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { LobbyManagementService } from '@app/services/lobby-management/lobby-management.service';
import { GameViewManagementService } from '@app/services/game-view-management/game-view-management.service';
import { Server, Socket } from 'socket.io';
import { RoomData } from '@app/interfaces/room-data';
import { MOCK_ROOM } from '@app/mocks/mock-room';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';

describe('DisconnectionManagerService', () => {
    let service: DisconnectionManagerService;
    let lobbyService: LobbyService;
    let lobbyManagementService: LobbyManagementService;
    let gameViewManagementService: GameViewManagementService;
    let mockServer: Server;
    let mockSocket: Socket;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DisconnectionManagerService,
                {
                    provide: LobbyService,
                    useValue: {
                        getPlayerRoomAndIdBySocketId: jest.fn(),
                        getRoom: jest.fn(),
                    },
                },
                {
                    provide: LobbyManagementService,
                    useValue: {
                        handleDisconnectLobby: jest.fn(),
                    },
                },
                {
                    provide: GameViewManagementService,
                    useValue: {
                        handleDisconnectGameView: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<DisconnectionManagerService>(DisconnectionManagerService);
        lobbyService = module.get<LobbyService>(LobbyService);
        lobbyManagementService = module.get<LobbyManagementService>(LobbyManagementService);
        gameViewManagementService = module.get<GameViewManagementService>(GameViewManagementService);
        mockServer = {} as Server;
        mockSocket = { id: 'mock-socket-id' } as Socket;
    });

    describe('handleDisconnect', () => {
        it('should call handleDisconnectGameView if the room is started', () => {
            const playerData = { accessCode: MOCK_ROOM.accessCode, playerId: MOCK_CHARACTER_1.id, playerName: MOCK_CHARACTER_1.name };
            const room: RoomData = { ...MOCK_ROOM, isStarted: true };
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            service.handleDisconnect(mockSocket, mockServer);

            expect(lobbyService.getPlayerRoomAndIdBySocketId).toHaveBeenCalledWith(mockSocket.id);
            expect(lobbyService.getRoom).toHaveBeenCalledWith(playerData.accessCode);
            expect(gameViewManagementService.handleDisconnectGameView).toHaveBeenCalledWith(
                mockSocket,
                playerData.accessCode,
                mockServer,
            );
            expect(lobbyManagementService.handleDisconnectLobby).not.toHaveBeenCalled();
        });

        it('should call handleDisconnectLobby if the room is not started', () => {
            const playerData = { accessCode: MOCK_ROOM.accessCode, playerId: MOCK_CHARACTER_1.id, playerName: MOCK_CHARACTER_1.name };
            const room: RoomData = { ...MOCK_ROOM, isStarted: false };
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            service.handleDisconnect(mockSocket, mockServer);

            expect(lobbyService.getPlayerRoomAndIdBySocketId).toHaveBeenCalledWith(mockSocket.id);
            expect(lobbyService.getRoom).toHaveBeenCalledWith(playerData.accessCode);
            expect(lobbyManagementService.handleDisconnectLobby).toHaveBeenCalledWith(
                mockSocket,
                playerData.accessCode,
                mockServer,
            );
            expect(gameViewManagementService.handleDisconnectGameView).not.toHaveBeenCalled();
        });

        it('should not call any disconnection handlers if playerData is not found', () => {
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(undefined);

            service.handleDisconnect(mockSocket, mockServer);

            expect(lobbyService.getPlayerRoomAndIdBySocketId).toHaveBeenCalledWith(mockSocket.id);
            expect(lobbyService.getRoom).not.toHaveBeenCalled();
            expect(gameViewManagementService.handleDisconnectGameView).not.toHaveBeenCalled();
            expect(lobbyManagementService.handleDisconnectLobby).not.toHaveBeenCalled();
        });

        it('should not call any disconnection handlers if room is not found', () => {
            const playerData = { accessCode: MOCK_ROOM.accessCode, playerId: MOCK_CHARACTER_1.id, playerName: MOCK_CHARACTER_1.name };
            jest.spyOn(lobbyService, 'getPlayerRoomAndIdBySocketId').mockReturnValue(playerData);
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(undefined);

            service.handleDisconnect(mockSocket, mockServer);

            expect(lobbyService.getPlayerRoomAndIdBySocketId).toHaveBeenCalledWith(mockSocket.id);
            expect(lobbyService.getRoom).toHaveBeenCalledWith(playerData.accessCode);
            expect(gameViewManagementService.handleDisconnectGameView).not.toHaveBeenCalled();
            expect(lobbyManagementService.handleDisconnectLobby).not.toHaveBeenCalled();
        });
    });
});
