import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';

export const mockCharacter: Character = {
    name: 'name',
    id: '123',
    skin: { name: 'skin', skinUrl: 'url' },
    health: 6,
    speed: 4,
    damage: 4,
    defense: 4,
    d6Attribute: 'defense',
    d4Attribute: 'damage',
};
export const mockPlayer: Player = {
    id: '123',
    name: 'name',
    character: mockCharacter,
    isAdmin: false,
};
