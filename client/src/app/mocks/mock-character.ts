import { Character } from '@app/interfaces/character';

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
