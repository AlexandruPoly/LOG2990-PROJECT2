import { Character } from '@common/character';

export const MOCK_CHARACTER_1: Character = {
    name: 'Max',
    id: '123',
    skin: { name: 'skinMax', skinUrl: 'urlMax' },
    health: 6,
    speed: 4,
    damage: 4,
    defense: 4,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
    isAdmin: false,
    gamesWon: 1,
    maxHealth: 6,
    fleeAttemptRemaining: 3,
};
export const MOCK_CHARACTER_2: Character = {
    name: 'John',
    id: '234',
    skin: { name: 'skinJohn', skinUrl: 'urlJohn' },
    health: 4,
    speed: 6,
    damage: 4,
    defense: 4,
    d6Attribute: 'damage',
    d4Attribute: 'defense',
    isAdmin: false,
    gamesWon: 3,
    maxHealth: 4,
    fleeAttemptRemaining: 3,
};
export const MOCK_CHARACTER_3: Character = {
    name: 'Richard',
    id: '345',
    skin: { name: 'skinRichard', skinUrl: 'urlRichard' },
    health: 6,
    speed: 4,
    damage: 4,
    defense: 4,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
    isAdmin: false,
    gamesWon: 0,
    maxHealth: 6,
    fleeAttemptRemaining: 3,
};
export const MOCK_ADMIN: Character = {
    name: 'Richard',
    id: '345',
    skin: { name: 'skinRichard', skinUrl: 'urlRichard' },
    health: 6,
    speed: 4,
    damage: 4,
    defense: 4,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
    isAdmin: true,
    gamesWon: 0,
    maxHealth: 6,
    fleeAttemptRemaining: 3,
};
export const MOCK_CHARACTER_LIST = [MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3];
export const MOCK_CHARACTER_LIST_2 = [MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3, MOCK_ADMIN];
