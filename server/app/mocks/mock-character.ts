import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';

export const MOCK_PLAYER_ID = 'player-456';
export const MOCK_ORGANIZER_ID = 'organizer-id';

export const FAKE_HEALTH_IS_ACTIVE = -5;
export const FAKE_HEALTH_NOT_ACTIVE = -3;

export const MOCK_CHARACTER_1: Character = {
    name: 'Max',
    id: '123',
    skin: { name: 'skinMax', skinUrl: 'urlMax' },
    health: 6,
    maxHealth: 6,
    speed: 4,
    damage: 40,
    defense: 40,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
    isAdmin: false,
    gamesWon: 1,
    socketId: 'socket1',
    position: { x: 0, y: 0 },
    fleeAttemptRemaining: 2,
    movementLeft: 2,
    actionsLeft: 1,
};
export const MOCK_CHARACTER_2: Character = {
    name: 'John',
    id: '234',
    skin: { name: 'skinJohn', skinUrl: 'urlJohn' },
    health: 4,
    speed: 6,
    damage: 4,
    defense: 4,
    maxHealth: 4,
    d6Attribute: 'damage',
    d4Attribute: 'defense',
    isAdmin: false,
    gamesWon: 3,
    socketId: 'socket1',
    position: { x: 1, y: 1 },
    fleeAttemptRemaining: 2,
    actionsLeft: 1,
    movementLeft: 2,
};
export const MOCK_CHARACTER_NO_POSITION: Character = { ...MOCK_CHARACTER_1, position: {} as Coordinate };

export const MOCK_CHARACTER_LIST = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];
