import { Character } from '@common/character';

export interface RoomData {
    accessCode: string;
    organizerId: string;
    isLocked: boolean;
    isStarted: boolean;
    players: Character[];
    maxPlayers: number;
    currentPlayerIndex: number;
}
