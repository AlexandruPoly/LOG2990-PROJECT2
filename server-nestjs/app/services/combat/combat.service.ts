import { TileType } from '@app/const/const-tile';
import { Character } from '@app/interfaces/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CombatService {
    readonly d4: number = 4;
    readonly d6: number = 6;
    readonly evadeChance: number = 10;

    playerOneMaxHealth: number;
    playerTwoMaxHealth: number;
    playerOnePosition: Coordinate;
    playerTwoPosition: Coordinate;
    playerOneEvadeAttemptRemaining: number = 2;
    playerTwoEvadeAttemptRemaining: number = 2;
    playerTurn: Character;
    playerNotTurn: Character;
    turnCounter: number = 0;

    constructor(private gameViewService: GameViewService) {}

    startCombatInitialize(player1: Character, player2: Character, player1Coordinate: Coordinate, player2Coordinate: Coordinate) {
        this.playerOneMaxHealth = player1.health;
        this.playerTwoMaxHealth = player2.health;
        this.playerOnePosition = player1Coordinate;
        this.playerTwoPosition = player2Coordinate;
        this.decideInitiative(player1, player2);
    }

    attack(): boolean {
        let attackerDamage: number = this.playerTurn.damage;
        let defenderDefense: number = this.playerNotTurn.defense;

        attackerDamage = this.rollBonusDice(this.playerTurn, attackerDamage, 'attacker');
        defenderDefense = this.rollBonusDice(this.playerNotTurn, defenderDefense, 'defender');

        attackerDamage = this.verifyIceDebuff(this.playerOnePosition, attackerDamage, this.gameViewService.gameMap);
        defenderDefense = this.verifyIceDebuff(this.playerTwoPosition, defenderDefense, this.gameViewService.gameMap);

        this.turnCounter++;

        if (attackerDamage > defenderDefense) {
            return true;
        }
        return false;
    }

    evade(): boolean {
        this.turnCounter++;
        if (this.turnCounter % 2 === 0) {
            if (this.playerTwoEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    return true;
                }
                this.playerTwoEvadeAttemptRemaining--;
            }
        } else {
            if (this.playerOneEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    return true;
                }
                this.playerOneEvadeAttemptRemaining--;
            }
        }
        return false;
    }

    endTurn() {
        const temp: Character = this.playerTurn;
        this.playerTurn = this.playerNotTurn;
        this.playerNotTurn = temp;
    }

    resetHealthPlayers(player1: Character, player2: Character): void {
        player1.health = this.playerOneMaxHealth;
        player2.health = this.playerTwoMaxHealth;
    }

    private decideInitiative(player1: Character, player2: Character) {
        if (player1.speed >= player2.speed) {
            this.playerTurn = player1;
            this.playerNotTurn = player2;
        } else {
            this.playerTurn = player2;
            this.playerNotTurn = player1;
        }
    }

    private rollBonusDice(player: Character, stat: number, role: string): number {
        if (role === 'attacker') {
            if (player.d4Attribute === 'damage') {
                return stat + (Math.floor(Math.random() * this.d4) + 1);
            } else {
                return stat + (Math.floor(Math.random() * this.d6) + 1);
            }
        } else {
            if (player.d4Attribute === 'defense') {
                return stat + (Math.floor(Math.random() * this.d4) + 1);
            } else {
                return stat + (Math.floor(Math.random() * this.d6) + 1);
            }
        }
    }

    private verifyIceDebuff(playerPosition: Coordinate, stat: number, map: GameMap): number {
        if (map.mapGrid[playerPosition.x][playerPosition.y].tileType === TileType.Ice) {
            return stat - 2;
        } else return stat;
    }
}
