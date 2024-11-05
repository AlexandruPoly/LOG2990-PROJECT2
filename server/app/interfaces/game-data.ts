import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';
import { GameMap } from './game-map';
import { Timer } from './timer';

export interface GameData {
    gameMap: GameMap;
    playerOne: Character;
    playerTwo: Character;
    playerList: Character[];
    exitedPlayers: ExitedPlayers[];
    turnCounter: number;
    activePlayerIndex: number;
    timer: Timer;
    isInCombat?: boolean;
}

export interface AttackData {
    success: boolean;
    attackerDice: number;
    defenderDice: number;
    attackerDebuff?: number;
    defenderDebuff?: number;
}
