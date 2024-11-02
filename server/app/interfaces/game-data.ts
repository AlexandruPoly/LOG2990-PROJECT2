import { Character } from '@common/character';
import { GameMap } from './game-map';
import { Timer } from './timer';

export interface GameData {
    gameMap: GameMap;
    playerOne: Character;
    playerTwo: Character;
    playerList: Character[];
    turnCounter: number;
    activePlayerIndex: number;
    timer: Timer;
}

export interface AttackData {
    success: boolean;
    attackerDice: number;
    defenderDice: number;
    attackerDebuff?: number;
    defenderDebuff?: number;
}
