import { Character } from './character';

export interface RoomData {
    accessCode: string;
    organizerId: string;
    isLocked: boolean;
    isStarted: boolean;
    players: Character[];
    maxPlayers: number;
}
