import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';
import { GameMap } from './game-map';
import { Timer } from './timer';

export interface GameData {
    gameMap: GameMap;
    playerAttacker: Character;
    playerDefender: Character;
    playerList: Character[];
    exitedPlayers: ExitedPlayers[];
    activePlayerIndex: number;
    timer: Timer;
    isInCombat?: boolean;
}
