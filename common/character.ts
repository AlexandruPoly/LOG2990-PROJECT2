import { Coordinate } from '@common/coordinate';
import { Skin } from '@common/skin';

export interface Character {
    name: string;
    id: string;
    skin: Skin;
    maxHealth: number;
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
    fleeAttemptRemaining: number;
    movementLeft: number;
    actionsLeft: number;
    isVirtual?: boolean;
    virtualType?: string;
    inventory: string[];
}
