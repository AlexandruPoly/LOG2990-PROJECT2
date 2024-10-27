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

    playerOneSocketId: string;
    playerTwoSocketId: string;
    playerOneMaxHealth: number;
    playerTwoMaxHealth: number;
    playerOneEvadeAttemptRemaining: number;
    playerTwoEvadeAttemptRemaining: number;
    playerTurn: Character;
    playerNotTurn: Character;
    gameMap: GameMap;
    turnCounter: number = 0;

    constructor(private gameViewService: GameViewService) {}

    startCombatInitialize(player1: Character, player2: Character, gameMap: GameMap, playerOneSocketId: string, playerTwoSocketId: string): Character {
        this.playerOneSocketId = playerOneSocketId;
        this.playerTwoSocketId = playerTwoSocketId;
        this.playerOneMaxHealth = player1.health;
        this.playerTwoMaxHealth = player2.health;
        this.playerOneEvadeAttemptRemaining = 2;
        this.playerTwoEvadeAttemptRemaining = 2;
        this.gameMap = gameMap;
        this.decideInitiative(player1, player2);
        return this.playerTurn;
    }

    attack(): { attacker: Character; defender: Character; success: boolean; playerOneSocketId: string; playerTwoSocketId: string } {
        const response = {
            attacker: this.playerTurn,
            defender: this.playerNotTurn,
            success: false,
            playerOneSocketId: this.playerOneSocketId,
            playerTwoSocketId: this.playerTwoSocketId,
        };

        let attackerDamage: number = this.playerTurn.damage;
        let defenderDefense: number = this.playerNotTurn.defense;

        attackerDamage = this.rollBonusDice(this.playerTurn, attackerDamage, 'attacker');
        defenderDefense = this.rollBonusDice(this.playerNotTurn, defenderDefense, 'defender');

        // attackerDamage = this.verifyIceDebuff(this.playerTurn.position, attackerDamage);
        // defenderDefense = this.verifyIceDebuff(this.playerNotTurn.position, defenderDefense);

        this.endTurn();
        this.turnCounter++;

        if (attackerDamage > defenderDefense) {
            response.success = true;
            response.defender.health--;
            return response;
        }
        return response;
    }

    flee(): { success: boolean; character: Character; fleeAttemptsRemaining: number; playerOneSocketId: string; playerTwoSocketId: string } {
        const response = {
            success: false,
            character: this.playerTurn,
            fleeAttemptsRemaining: 0,
            playerOneSocketId: this.playerOneSocketId,
            playerTwoSocketId: this.playerTwoSocketId,
        };
        if (this.turnCounter % 2 === 0) {
            if (this.playerTwoEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    response.success = true;
                    return response;
                }
                this.playerTwoEvadeAttemptRemaining--;
                response.fleeAttemptsRemaining = this.playerTwoEvadeAttemptRemaining;
            }
        } else {
            if (this.playerOneEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    response.success = true;
                    return response;
                }
                this.playerOneEvadeAttemptRemaining--;
                response.fleeAttemptsRemaining = this.playerOneEvadeAttemptRemaining;
            }
        }
        this.turnCounter++;
        this.endTurn();
        return response;
    }

    endTurn() {
        const temp: Character = this.playerTurn;
        this.playerTurn = this.playerNotTurn;
        this.playerNotTurn = temp;
    }

    resetPlayersHealth(): { playerOneMaxHealth: number; playerTwoMaxHealth: number } {
        return { playerOneMaxHealth: this.playerOneMaxHealth, playerTwoMaxHealth: this.playerTwoMaxHealth };
    }

    private decideInitiative(player1: Character, player2: Character) {
        if (player1.speed >= player2.speed) {
            this.playerTurn = player1;
            this.playerNotTurn = player2;
        } else {
            this.playerTurn = player2;
            this.playerNotTurn = player1;
        }
        // temporaire pour test a enlever
        this.playerTurn.position = { x: 0, y: 0 };
        this.playerNotTurn.position = { x: 0, y: 1 };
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

    private verifyIceDebuff(playerPosition: Coordinate, stat: number): number {
        if (this.gameMap.mapGrid[playerPosition.x][playerPosition.y].tileType === TileType.Ice) {
            return stat - 2;
        } else return stat;
    }
}
