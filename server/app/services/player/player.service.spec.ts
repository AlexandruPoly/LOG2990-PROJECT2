import { Test, TestingModule } from '@nestjs/testing';
import { PlayerService } from './player.service';
import { RoomService } from '@app/services/room/room.service';
import { mockRoomService, MOCK_ROOM_ACCESS_CODE } from '@app/mocks/mock-room-service';
import { MOCK_ROOM } from '@app/mocks/mock-room';

import { MOCK_PLAYER_ID, MOCK_ORGANIZER_ID } from '@app/mocks/mock-character';

describe('PlayerService', () => {
    let service: PlayerService;
    let roomService: RoomService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PlayerService,
                {
                    provide: RoomService,
                    useValue: mockRoomService,
                },
            ],
        }).compile();

        service = module.get<PlayerService>(PlayerService);
        roomService = module.get<RoomService>(RoomService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('handlePlayerDisconnect', () => {
        it('should delete room if the player is the organizer', () => {
            jest.spyOn(roomService, 'getRoom').mockReturnValue(MOCK_ROOM);
            jest.spyOn(roomService, 'deleteRoom');

            const result = service.handlePlayerDisconnect(MOCK_ROOM_ACCESS_CODE, MOCK_ORGANIZER_ID);

            expect(roomService.getRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(roomService.deleteRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(result).toBe(true);
        });

        it('should remove the player from the room if not the organizer', () => {
            jest.spyOn(roomService, 'getRoom').mockReturnValue(MOCK_ROOM);
            jest.spyOn(roomService, 'removePlayerFromRoom');

            const result = service.handlePlayerDisconnect(MOCK_ROOM_ACCESS_CODE, MOCK_PLAYER_ID);

            expect(roomService.getRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(roomService.removePlayerFromRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE, MOCK_PLAYER_ID);
            expect(result).toBe(false);
        });

        it('should return false if the room does not exist', () => {
            jest.spyOn(roomService, 'getRoom').mockReturnValue(undefined);

            const result = service.handlePlayerDisconnect(MOCK_ROOM_ACCESS_CODE, MOCK_PLAYER_ID);

            expect(roomService.getRoom).toHaveBeenCalledWith(MOCK_ROOM_ACCESS_CODE);
            expect(result).toBe(false);
        });
    });
});
