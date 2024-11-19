import { Character } from '@common/character';
import { ItemType } from '@common/const-items';
import { Coordinate } from '@common/coordinate';
export const MOCK_EMPTY_PLAYER_STAT = {
    totalFight: 0,
    totalFlee: 0,
    totalWin: 0,
    totalLose: 0,
    totalDamageTaken: 0,
    totalDamageDealt: 0,
    totalTileExplored: [],
    totalItemPickup: [],
};

export const MOCK_PLAYER_ID = 'player-456';
export const MOCK_ORGANIZER_ID = 'organizer-id';

export const MOCK_CHARACTER_1: Character = {
    name: 'Max',
    id: '123',
    skin: { name: 'skinMax', skinUrl: 'urlMax', isAvailable: true },
    health: 6,
    maxHealth: 6,
    speed: 4,
    damage: 40,
    defense: 40,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
    isAdmin: false,
    socketId: 'socket1',
    position: { x: 0, y: 0 },
    fleeAttemptRemaining: 2,
    movementLeft: 2,
    actionsLeft: 1,
    playerStat: MOCK_EMPTY_PLAYER_STAT,
    inventory: [],
};
export const MOCK_CHARACTER_2: Character = {
    name: 'John',
    id: '234',
    skin: { name: 'skinJohn', skinUrl: 'urlJohn', isAvailable: true },
    health: 4,
    speed: 6,
    damage: 4,
    defense: 4,
    maxHealth: 4,
    d6Attribute: 'damage',
    d4Attribute: 'defense',
    isAdmin: false,
    socketId: 'socket1',
    position: { x: 1, y: 1 },
    fleeAttemptRemaining: 2,
    actionsLeft: 1,
    movementLeft: 2,
    playerStat: MOCK_EMPTY_PLAYER_STAT,
    inventory: [],
};

export const MOCK_CHARACTER_3: Character = {
    name: 'Jetty',
    id: '2114',
    skin: { name: 'skinJetty', skinUrl: 'urlJetty', isAvailable: true },
    health: 6,
    speed: 4,
    damage: 4,
    defense: 4,
    maxHealth: 4,
    d6Attribute: 'damage',
    d4Attribute: 'defense',
    isAdmin: false,
    playerStat: MOCK_EMPTY_PLAYER_STAT,
    socketId: 'socket3',
    position: { x: 5, y: 5 },
    fleeAttemptRemaining: 2,
    actionsLeft: 1,
    movementLeft: 4,
    inventory: [ItemType.JetPack],
};

export const MOCK_CHARACTER_NO_FLEE_ATTEMPTS: Character = { ...MOCK_CHARACTER_1, fleeAttemptRemaining: 0 };

export const MOCK_CHARACTER_NO_POSITION: Character = { ...MOCK_CHARACTER_1, position: {} as Coordinate };

export const MOCK_CHARACTER_LIST = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];
