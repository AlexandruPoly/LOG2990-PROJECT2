import { PlayerStat } from './player-stat';

export interface ExitedPlayers {
    id: string;
    name: string;
    playerStat: PlayerStat;
    isAdmin: boolean;
}
