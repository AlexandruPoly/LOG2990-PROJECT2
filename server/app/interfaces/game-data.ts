import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';
import { GameStats } from '@common/game-stats';
import { GameMap } from './game-map';
export interface GameData {
    gameMap: GameMap;
    playerAttacker: Character;
    playerDefender: Character;
    playerList: Character[];
    exitedPlayers: ExitedPlayers[];
    activePlayerIndex: number;
    isInCombat?: boolean;
    gameStats: GameStats;
    isPostGame: boolean;
}
