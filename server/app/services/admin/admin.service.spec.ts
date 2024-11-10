import { MOCK_CHARACTER_1, MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MAX_PLAYERS_FULL, MAX_PLAYERS_NOT_FULL, MOCK_ROOM } from '@app/mocks/mock-room';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';

describe('AdminService', () => {
    let adminService: AdminService;
    let lobbyService: LobbyService;
    let gameDataService: GameDataService;

    const mockAccessCode = MOCK_ROOM.accessCode;
    const mockAdminId = MOCK_ROOM.organizerId;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AdminService,
                {
                    provide: LobbyService,
                    useValue: {
                        getRoom: jest.fn(),
                        removePlayerFromRoom: jest.fn(),
                        determinePlayersTurn: jest.fn(),
                    },
                },
                {
                    provide: GameDataService,
                    useValue: {
                        setPlayerList: jest.fn(),
                    },
                },
            ],
        }).compile();

        adminService = module.get<AdminService>(AdminService);
        lobbyService = module.get<LobbyService>(LobbyService);
        gameDataService = module.get<GameDataService>(GameDataService);
    });

    describe('lockRoom', () => {
        it('should lock the room if the admin is the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: mockAdminId, isLocked: false };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.lockRoom(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: true });
            expect(room.isLocked).toBe(true);
        });

        it('should not lock the room if the admin is not the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: 'anotherAdminId', isLocked: false };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.lockRoom(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: false });
            expect(room.isLocked).toBe(false);
        });
    });

    describe('unlockRoom', () => {
        it('should unlock the room if the admin is the organizer and there is space', () => {
            const room = { ...MOCK_ROOM, isLocked: true, maxPlayers: MAX_PLAYERS_NOT_FULL, players: [MOCK_CHARACTER_1] };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.unlockRoom(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: true });
            expect(room.isLocked).toBe(false);
        });

        it('should not unlock the room if it is full', () => {
            const room = { ...MOCK_ROOM, isLocked: true, players: Array(MAX_PLAYERS_FULL).fill(MOCK_CHARACTER_1) };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.unlockRoom(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: false, reason: 'Erreur lors du dévérouillement, la salle est pleine.' });
            expect(room.isLocked).toBe(true);
        });

        it('should not unlock the room if the admin is not the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: 'anotherAdminId', isLocked: true };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.unlockRoom(mockAdminId, mockAccessCode);
            expect(result).toBeUndefined();
        });
    });

    describe('kickPlayer', () => {
        it('should kick the player if the admin is the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: mockAdminId, players: MOCK_CHARACTER_LIST };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.kickPlayer(mockAdminId, mockAccessCode, MOCK_CHARACTER_1.id);
            expect(result).toEqual({ success: true, playerSocketId: MOCK_CHARACTER_1.socketId });
            expect(lobbyService.removePlayerFromRoom).toHaveBeenCalledWith(mockAccessCode, MOCK_CHARACTER_1.id);
        });

        it('should not kick the player if the player is not found', () => {
            const room = { ...MOCK_ROOM, players: [] };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.kickPlayer(mockAdminId, mockAccessCode, MOCK_CHARACTER_1.id);
            expect(result).toEqual({ success: false });
            expect(lobbyService.removePlayerFromRoom).not.toHaveBeenCalled();
        });

        it('should not kick the player if the admin is not the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: 'anotherAdminId', players: MOCK_CHARACTER_LIST };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.kickPlayer(mockAdminId, mockAccessCode, MOCK_CHARACTER_1.id);
            expect(result).toEqual({ success: false });
            expect(lobbyService.removePlayerFromRoom).not.toHaveBeenCalled();
        });
    });

    describe('startGame', () => {
        it('should start the game if room is locked and has more than one player', () => {
            const room = { ...MOCK_ROOM, organizerId: mockAdminId, isLocked: true, players: MOCK_CHARACTER_LIST };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.startGameAdmin(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: true });
            expect(lobbyService.determinePlayersTurn).toHaveBeenCalledWith(room);
            expect(gameDataService.setPlayerList).toHaveBeenCalledWith(mockAccessCode, room.players);
        });

        it('should not start the game if room is not locked', () => {
            const room = { ...MOCK_ROOM, isLocked: false, players: MOCK_CHARACTER_LIST };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.startGameAdmin(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: false, reason: 'Il faut vérouiller la salle pour commencer la partie.' });
            expect(lobbyService.determinePlayersTurn).not.toHaveBeenCalled();
            expect(gameDataService.setPlayerList).not.toHaveBeenCalled();
        });

        it('should not start the game if there are not enough players', () => {
            const room = { ...MOCK_ROOM, isLocked: true, players: [MOCK_CHARACTER_1] };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.startGameAdmin(mockAdminId, mockAccessCode);
            expect(result).toEqual({ success: false, reason: 'Il faut au moins un joueur de plus pour commencer la partie.' });
            expect(lobbyService.determinePlayersTurn).not.toHaveBeenCalled();
            expect(gameDataService.setPlayerList).not.toHaveBeenCalled();
        });

        it('should not start the game if the admin is not the organizer', () => {
            const room = { ...MOCK_ROOM, organizerId: 'anotherAdminId', isLocked: true, players: MOCK_CHARACTER_LIST };
            jest.spyOn(lobbyService, 'getRoom').mockReturnValue(room);

            const result = adminService.startGameAdmin(mockAdminId, mockAccessCode);
            expect(result).toBeUndefined();
            expect(lobbyService.determinePlayersTurn).not.toHaveBeenCalled();
            expect(gameDataService.setPlayerList).not.toHaveBeenCalled();
        });
    });
});
