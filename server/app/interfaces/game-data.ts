import { Character } from '@common/character';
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
}

export interface ExitedPlayers{
    id: string;
    name : string;
    gamesWon : number;
}

export interface AttackData {
    success: boolean;
    attackerDice: number;
    defenderDice: number;
    attackerDebuff?: number;
    defenderDebuff?: number;
}
