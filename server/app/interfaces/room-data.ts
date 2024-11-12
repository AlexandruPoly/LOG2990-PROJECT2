import { Character } from '@common/character';
import { Skin } from '@common/skin';

export interface RoomData {
    accessCode: string;
    organizerId: string;
    isLocked: boolean;
    isStarted: boolean;
    players: Character[];
    maxPlayers: number;
    skins: Skin[];
}
