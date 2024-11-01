import { Character } from '@common/character';
import { GameMap } from './game-map';

export interface GameData {
    gameMap: GameMap;
    playerOne: Character;
    playerTwo: Character;
    playerList: Character[];
    turnCounter: number;
    countDown: number;
    interval;
}

export interface attackData {
    success: boolean;
    attackerDice: number;
    defenderDice: number;
    attackerDebuff?: number;
    defenderDebuff?: number;
}
