import { Character } from '@app/interfaces/character';

export interface Player {
    id: string;
    name: string;
    character: Character;
    isAdmin: boolean;
}
