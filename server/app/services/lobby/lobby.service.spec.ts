import { SPAWN_DECREMENT } from '@app/const/const-values';
import { RoomData } from '@app/interfaces/room-data';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { MAX_PLAYERS_FULL, MAX_PLAYERS_NOT_FULL, MOCK_ROOM } from '@app/mocks/mock-room';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { LobbyService } from './lobby.service';

describe('LobbyService', () => {
    let service: LobbyService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [LobbyService],
        }).compile();

        service = module.get<LobbyService>(LobbyService);
        service['rooms'].set(MOCK_ROOM.accessCode, MOCK_ROOM);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createRoomWithAdmin', () => {
        it('should create a room and add an admin player', () => {
            const result = service.createRoomWithAdmin('admin-id', MAX_PLAYERS_NOT_FULL, MOCK_CHARACTER_1);
            expect(result.room.organizerId).toBe('admin-id');
            expect(result.room.players).toContainEqual({ ...MOCK_CHARACTER_1, isAdmin: true });
            expect(result.success).toBe(true);
        });
    });

    describe('createRoom', () => {
        it('should create a room with the given organizerId and maxPlayers', () => {
            const room = service.createRoom('new-organizer-id', MAX_PLAYERS_FULL);
            expect(room.organizerId).toBe('new-organizer-id');
            expect(room.maxPlayers).toBe(MAX_PLAYERS_FULL);
        });
    });

    describe('getRoom', () => {
        it('should return the correct room based on access code', () => {
            const room = service.getRoom(MOCK_ROOM.accessCode);
            expect(room).toBe(MOCK_ROOM);
        });

        it('should return undefined if room does not exist', () => {
            const room = service.getRoom('non-existent-access-code');
            expect(room).toBeUndefined();
        });
    });

    describe('isRoomJoinable', () => {
        beforeEach(() => {
            MOCK_ROOM.isLocked = false;
            MOCK_ROOM.players.length = 0;
            MOCK_ROOM.maxPlayers = MAX_PLAYERS_FULL;
        });

        it('should return success if room is joinable', () => {
            const result = service.isRoomJoinable(MOCK_ROOM.accessCode);
            expect(result.success).toBe(true);
        });

        it('should return failure with a reason if room is full', () => {
            MOCK_ROOM.players.length = MOCK_ROOM.maxPlayers;
            const result = service.isRoomJoinable(MOCK_ROOM.accessCode);
            expect(result.success).toBe(false);
            expect(result.reason).toBe('La salle est pleine');
        });

        it('should return failure with a reason if room is locked', () => {
            MOCK_ROOM.isLocked = true;
            const result = service.isRoomJoinable(MOCK_ROOM.accessCode);
            expect(result.success).toBe(false);
            expect(result.reason).toBe('La salle est vérouillé');
        });

        it("should return failure with a reason if room doesn't exist", () => {
            const result = service.isRoomJoinable('non-existent-access-code');
            expect(result.success).toBe(false);
            expect(result.reason).toBe("La salle n'existe pas");
        });
    });

    describe('addPlayerToRoom', () => {
        beforeEach(() => {
            MOCK_ROOM.isLocked = false;
            MOCK_ROOM.players.length = 0;
            MOCK_ROOM.maxPlayers = 3;
        });

        it('should add a player to the room and update socketIdToPlayerData', () => {
            const result = service.addPlayerToRoom(MOCK_ROOM.accessCode, MOCK_CHARACTER_1);

            expect(result).toBe(true);
            expect(MOCK_ROOM.players).toContain(MOCK_CHARACTER_1);
            expect(service['socketIdToPlayerData'].get(MOCK_CHARACTER_1.socketId)).toEqual({
                accessCode: MOCK_ROOM.accessCode,
                playerId: MOCK_CHARACTER_1.id,
                playerName: MOCK_CHARACTER_1.name,
            });
        });

        it('should lock the room if the number of players reaches the maxPlayers limit', () => {
            MOCK_ROOM.players.push({ ...MOCK_CHARACTER_1, id: 'player-1' });
            MOCK_ROOM.players.push({ ...MOCK_CHARACTER_1, id: 'player-2' });

            const result = service.addPlayerToRoom(MOCK_ROOM.accessCode, MOCK_CHARACTER_1);

            expect(result).toBe(true);
            expect(MOCK_ROOM.players).toContain(MOCK_CHARACTER_1);
            expect(MOCK_ROOM.isLocked).toBe(true);
        });

        it('should return false if room does not exist', () => {
            const result = service.addPlayerToRoom('non-existent-access-code', MOCK_CHARACTER_1);
            expect(result).toBe(false);
        });
    });

    describe('removePlayerFromRoom', () => {
        it('should remove a player from the room', () => {
            service.removePlayerFromRoom(MOCK_ROOM.accessCode, MOCK_CHARACTER_1.id);
            expect(MOCK_ROOM.players).not.toContain(MOCK_CHARACTER_1);
        });

        it('should do nothing if the room does not exist', () => {
            const initialPlayersCount = MOCK_ROOM.players.length;
            service.removePlayerFromRoom('invalid-code', MOCK_CHARACTER_1.id);
            expect(MOCK_ROOM.players.length).toBe(initialPlayersCount);
        });
    });

    describe('getPlayerRoomAndIdBySocketId', () => {
        it('should return the player data if a matching socket ID is found', () => {
            const mockPlayerData = { accessCode: '1234', playerId: 'player1', playerName: 'TestPlayer' };
            service['socketIdToPlayerData'].set('socket123', mockPlayerData);
            const result = service.getPlayerRoomAndIdBySocketId('socket123');
            expect(result).toEqual(mockPlayerData);
        });

        it('should return undefined if no matching socket ID is found', () => {
            service['socketIdToPlayerData'].clear();
            const result = service.getPlayerRoomAndIdBySocketId('non-existent-socket-id');
            expect(result).toBeUndefined();
        });
    });

    describe('deleteRoom', () => {
        it('should delete all players from socketIdToPlayerData and remove the room', () => {
            MOCK_ROOM.players = [
                { ...MOCK_CHARACTER_1, socketId: 'socket-1', id: 'player-1' },
                { ...MOCK_CHARACTER_1, socketId: 'socket-2', id: 'player-2' },
            ];
            service['rooms'].set(MOCK_ROOM.accessCode, MOCK_ROOM);
            service['socketIdToPlayerData'].set('socket-1', { accessCode: MOCK_ROOM.accessCode, playerId: 'player-1', playerName: 'Player One' });
            service['socketIdToPlayerData'].set('socket-2', { accessCode: MOCK_ROOM.accessCode, playerId: 'player-2', playerName: 'Player Two' });

            service.deleteRoom(MOCK_ROOM.accessCode);

            expect(service['socketIdToPlayerData'].has('socket-1')).toBe(false);
            expect(service['socketIdToPlayerData'].has('socket-2')).toBe(false);
            expect(service['rooms'].has(MOCK_ROOM.accessCode)).toBe(false);
        });

        it('should do nothing if the room does not exist', () => {
            service['rooms'].clear();

            service.deleteRoom('non-existent-access-code');

            expect(service['socketIdToPlayerData'].size).toBe(0);
        });
    });

    describe('isOrganizer', () => {
        it('should return true if the player is the organizer', () => {
            const isOrganizer = service.isOrganizer(MOCK_ROOM.accessCode, MOCK_ROOM.organizerId);
            expect(isOrganizer).toBe(true);
        });

        it('should return false if the player is not the organizer', () => {
            const isOrganizer = service.isOrganizer(MOCK_ROOM.accessCode, 'random-player-id');
            expect(isOrganizer).toBe(false);
        });
    });

    describe('getSocketIdByPlayerId', () => {
        it('should return the socket ID if a matching player ID is found', () => {
            const mockPlayerData = { accessCode: '1234', playerId: 'player1', playerName: 'TestPlayer' };
            service['socketIdToPlayerData'].set('socket123', mockPlayerData);
            const result = service['getSocketIdByPlayerId']('player1');
            expect(result).toBe('socket123');
        });

        it('should return an empty string if no matching player ID is found', () => {
            service['socketIdToPlayerData'].clear();
            const result = service['getSocketIdByPlayerId']('non-existent-player-id');
            expect(result).toBe('');
        });
    });

    describe('getPlayersInRoom', () => {
        it('should return players if the room exists', () => {
            MOCK_ROOM.players = [MOCK_CHARACTER_1];
            service['rooms'].set(MOCK_ROOM.accessCode, MOCK_ROOM);

            const result = service.getPlayersInRoom(MOCK_ROOM.accessCode);
            expect(result).toEqual([MOCK_CHARACTER_1]);
        });

        it('should return an empty array if the room does not exist', () => {
            service['rooms'].clear();
            const result = service.getPlayersInRoom('non-existent-access-code');
            expect(result).toEqual([]);
        });
    });

    describe('getPlayerIdBySocketId', () => {
        it('should return the player ID if player data is found', () => {
            const mockPlayerData = { accessCode: '1234', playerId: 'player1', playerName: 'TestPlayer' };
            service['socketIdToPlayerData'].set('socket123', mockPlayerData);
            const result = service.getPlayerIdBySocketId('socket123');
            expect(result).toBe(mockPlayerData.playerId);
        });

        it('should return null if no player data is found for the socket ID', () => {
            service['socketIdToPlayerData'].clear();
            const result = service.getPlayerIdBySocketId('non-existent-socket-id');
            expect(result).toBeNull();
        });
    });

    // describe('randomizePlayerOrder', () => {
    //     it('should randomize players with the specified speed within the given range', () => {
    //         const room: RoomData = { ...MOCK_ROOM, players: [{ ...MOCK_CHARACTER_1, speed: 4 }, { ...MOCK_CHARACTER_2, speed: 4 }] };
    //         jest.spyOn(Math, 'random').mockReturnValue(0.5);

    //         service.randomizePlayerOrder(room, 0, room.players.length, 4);

    //         expect(room.players).toEqual(
    //             expect.arrayContaining([
    //                 expect.objectContaining({ speed: 4 }),
    //                 expect.objectContaining({ speed: 4 }),
    //             ])
    //         );
    //     });

    //     it('should not alter player order if no players have the specified speed', () => {
    //         const room: RoomData = { ...MOCK_ROOM, players: [{ ...MOCK_CHARACTER_1, speed: 3 }, { ...MOCK_CHARACTER_2, speed: 5 }] };
    //         const originalOrder = [...room.players];

    //         service.randomizePlayerOrder(room, 0, room.players.length, 4);

    //         expect(room.players).toEqual(originalOrder);
    //     });
    // });

    // describe('determinePlayersTurn', () => {
    //     it('should sort players by speed and randomize their order within speed groups', () => {
    //         const room: RoomData = {
    //             ...MOCK_ROOM,
    //             players: [
    //                 { ...MOCK_CHARACTER_1, speed: 5 },
    //                 { ...MOCK_CHARACTER_2, speed: 3 },
    //             ],
    //         };
    //         jest.spyOn(service, 'randomizePlayerOrder');

    //         service.determinePlayersTurn(room);

    //         expect(room.players[0].speed).toBeGreaterThanOrEqual(room.players[1].speed);
    //         expect(service.randomizePlayerOrder).toHaveBeenCalledTimes(2);
    //         expect(service.randomizePlayerOrder).toHaveBeenCalledWith(room, 0, 1, MAX_SPEED);
    //         expect(service.randomizePlayerOrder).toHaveBeenCalledWith(room, 1, room.players.length, MIN_SPEED);
    //     });
    // });

    describe('assignSpawnPointsToPlayers', () => {
        it('should assign shuffled spawn points to each player', () => {
            const room: RoomData = {
                ...MOCK_ROOM,
                players: [{ ...MOCK_CHARACTER_1 }, { ...MOCK_CHARACTER_2 }],
            };
            service['rooms'].set(room.accessCode, room);
            const spawnPoints: Coordinate[] = [
                { x: 1, y: 1 },
                { x: 2, y: 2 },
            ];
            jest.spyOn(Math, 'random').mockReturnValue(SPAWN_DECREMENT);

            service.assignSpawnPointsToPlayers(room.accessCode, spawnPoints);

            expect(room.players[0].position).toEqual(spawnPoints[0]);
            expect(room.players[0].spawnPosition).toEqual(spawnPoints[0]);
            expect(room.players[1].position).toEqual(spawnPoints[1]);
            expect(room.players[1].spawnPosition).toEqual(spawnPoints[1]);
        });

        it('should return an empty array if the room does not exist', () => {
            const spawnPoints: Coordinate[] = [
                { x: 1, y: 1 },
                { x: 2, y: 2 },
            ];
            const result = service.assignSpawnPointsToPlayers('invalid-code', spawnPoints);
            expect(result).toEqual([]);
        });
    });
});
