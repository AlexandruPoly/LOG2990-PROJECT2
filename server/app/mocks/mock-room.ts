import { RoomData } from '@app/interfaces/room-data';
import { MOCK_CHARACTER_1 } from './mock-character';

export const MAX_PLAYERS_FULL = 5;
export const MAX_PLAYERS_NOT_FULL = 4;

export const MOCK_ROOM: RoomData = {
    accessCode: 'test-room-access-code',
    organizerId: 'organizer-id',
    isLocked: false,
    isStarted: false,
    players: [MOCK_CHARACTER_1],
    maxPlayers: 4,
    currentPlayerIndex: 0,
};
