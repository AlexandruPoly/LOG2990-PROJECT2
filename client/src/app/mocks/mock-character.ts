import { Character } from '@app/interfaces/character';

export const mockCharacter1: Character = {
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
};
export const mockCharacter2: Character = {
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
};
export const mockCharacter3: Character = {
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
};
export const mockAdmin: Character = {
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
};
