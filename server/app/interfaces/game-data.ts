import { Character } from '@common/character';
import { GameStats } from '@common/game-stats';
import { GameMap } from './game-map';
export interface GameData {
    gameMap: GameMap;
    playerAttacker: Character;
    playerDefender: Character;
    playerList: Character[];
    exitedPlayers: Character[];
    activePlayerIndex: number;
    isInCombat?: boolean;
    isDebugEnabled: boolean;
    gameStats: GameStats;
    isPostGame: boolean;
}
