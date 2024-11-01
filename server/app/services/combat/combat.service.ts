import { GameMap } from '@app/interfaces/game-map';
import { TileType } from '@common/const-tile';
import { D4, D6 } from '@app/const/const-values';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
@Injectable()
export class CombatService {
    readonly d4: number = 4;
    readonly d6: number = 6;
    readonly evadeChance: number = 10;

    constructor(private gameViewService: GameViewService) {}

    startCombatInitialize(player1: Character, player2: Character, accessCode: string): Character {
        player1.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        player2.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        this.decideInitiative(player1, player2, accessCode);
        return this.gameViewService.getPlayerOne(accessCode);
    }

    attack(accessCode: string): boolean {
        const playerTurn: Character = this.gameViewService.getPlayerOne(accessCode);
        const playerNotTurn: Character = this.gameViewService.getPlayerTwo(accessCode);
        let attackerDamage: number = playerTurn.damage;
        let defenderDefense: number = playerNotTurn.defense;

        attackerDamage = this.rollBonusDice(playerTurn, attackerDamage, 'attacker');
        defenderDefense = this.rollBonusDice(playerNotTurn, defenderDefense, 'defender');

        attackerDamage = this.verifyIceDebuff(playerTurn.position, attackerDamage, accessCode);
        defenderDefense = this.verifyIceDebuff(playerNotTurn.position, defenderDefense, accessCode);

        if (attackerDamage > defenderDefense) {
            this.gameViewService.decrementLifePlayer2(accessCode);
            return true;
        }
        return false;
    }

    flee(accessCode: string): boolean {
        if (this.gameViewService.getPlayerOne(accessCode).fleeAttemptRemaining > 0) {
            if (Math.floor(Math.random() * this.evadeChance) + 1 > D6) {
                return true;
            } else {
                this.gameViewService.decrementFleeAttemptPlayer1(accessCode);
            }
        }
        return false;
    }

    endTurn(accessCode: string) {
        const temp: Character = this.gameViewService.getPlayerOne(accessCode);
        this.gameViewService.setPlayerOne(accessCode, this.gameViewService.getPlayerTwo(accessCode));
        this.gameViewService.setPlayerTwo(accessCode, temp);
    }

    private decideInitiative(player1: Character, player2: Character, accessCode: string) {
        // temporaire pour test a enlever
        player1.position = { x: 0, y: 0 };
        player2.position = { x: 0, y: 1 };

        if (player1.speed >= player2.speed) {
            this.gameViewService.setPlayerOne(accessCode, player1);
            this.gameViewService.setPlayerTwo(accessCode, player2);
        } else {
            this.gameViewService.setPlayerOne(accessCode, player2);
            this.gameViewService.setPlayerTwo(accessCode, player1);
        }
    }

    private rollBonusDice(player: Character, stat: number, role: string): number {
        if (role === 'attacker') {
            if (player.d4Attribute === 'damage') {
                return stat + (Math.floor(Math.random() * D4) + 1);
            } else {
                return stat + (Math.floor(Math.random() * D6) + 1);
            }
        } else {
            if (player.d4Attribute === 'defense') {
                return stat + (Math.floor(Math.random() * D4) + 1);
            } else {
                return stat + (Math.floor(Math.random() * D6) + 1);
            }
        }
    }

    private verifyIceDebuff(playerPosition: Coordinate, stat: number, accessCode: string): number {
        if (this.gameViewService.getGameMapTile(accessCode, playerPosition).tileType === TileType.Ice) {
            return stat - 2;
        } else return stat;
    }
}
