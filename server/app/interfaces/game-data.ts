import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';
import { GameMap } from './game-map';

export interface GameData {
    gameMap: GameMap;
    playerAttacker: Character;
    playerDefender: Character;
    playerList: Character[];
    exitedPlayers: ExitedPlayers[];
    activePlayerIndex: number;
    isInCombat?: boolean;
    isDebugEnabled: boolean;
}
