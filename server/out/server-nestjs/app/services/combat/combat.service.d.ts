import { Character } from '@app/interfaces/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameViewService } from '@app/services/game-view/game-view.service';
export declare class CombatService {
    private gameViewService;
    readonly d4: number;
    readonly d6: number;
    readonly evadeChance: number;
    playerOneMaxHealth: number;
    playerTwoMaxHealth: number;
    playerOnePosition: Coordinate;
    playerTwoPosition: Coordinate;
    playerOneEvadeAttemptRemaining: number;
    playerTwoEvadeAttemptRemaining: number;
    playerTurn: Character;
    playerNotTurn: Character;
    turnCounter: number;
    constructor(gameViewService: GameViewService);
    startCombatInitialize(player1: Character, player2: Character, player1Coordinate: Coordinate, player2Coordinate: Coordinate): void;
    attack(): boolean;
    evade(): boolean;
    endTurn(): void;
    resetHealthPlayers(player1: Character, player2: Character): void;
    private decideInitiative;
    private rollBonusDice;
    private verifyIceDebuff;
}
