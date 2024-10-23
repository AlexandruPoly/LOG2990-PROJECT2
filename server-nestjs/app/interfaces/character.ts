import { Coordinate } from './coordinate';
import { Skin } from './skin';

export interface Character {
    id: string;
    socketId: string;
    name: string;
    skin: Skin;
    health: number;
    speed: number;
    damage: number;
    defense: number;
    d6Attribute: string;
    d4Attribute: string;
    isAdmin: boolean;
    gamesWon: number;
    position: Coordinate;
}
