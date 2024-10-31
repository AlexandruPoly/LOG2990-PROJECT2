import { Coordinate } from '@common/coordinate';
import { Skin } from './skin';

export interface Character {
    name: string;
    id: string;
    skin: Skin;
    health: number;
    speed: number;
    damage: number;
    defense: number;
    d6Attribute: string;
    d4Attribute: string;
    isAdmin: boolean;
    gamesWon: number;
    socketId?: string;
    position?: Coordinate;
    spawnPosition?: Coordinate;
    isConnected: boolean;
}
