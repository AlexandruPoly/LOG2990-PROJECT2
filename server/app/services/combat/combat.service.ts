import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NERF, D4, D6, EVADE_CHANCE, ICE_DEBUFF } from '@app/const/const-values';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { AttackData, DICE_ATTACK, DICE_DEFENSE } from '@common/attack-data';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';

@Injectable()
export class CombatService {
    constructor(
        private gameDataService: GameDataService,
        private timerService: TimerService,
        private movementService: MovementService,
    ) {}

    startCombatInitialize(player1: Character, player2: Character, accessCode: string): Character {
        player1.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        player2.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        this.decideInitiative(player1, player2, accessCode);
        this.gameDataService.setIsInCombat(accessCode, true);
        return this.gameDataService.getPlayerAttacker(accessCode);
    }

    attack(accessCode: string): AttackData {
        const response: AttackData = { success: false, attackerDice: 0, defenderDice: 0 };
        const playerTurn: Character = this.gameDataService.getPlayerAttacker(accessCode);
        const playerNotTurn: Character = this.gameDataService.getPlayerDefender(accessCode);
        let attackerDamage: number = playerTurn.damage;
        let defenderDefense: number = playerNotTurn.defense;

        response.attackerDice = this.rollBonusDice(playerTurn, DICE_ATTACK);
        response.defenderDice = this.rollBonusDice(playerNotTurn, DICE_DEFENSE);
        attackerDamage += response.attackerDice;
        defenderDefense += response.defenderDice;

        if (this.verifyIceDebuff(playerTurn.position, accessCode)) {
            response.attackerDebuff = ICE_DEBUFF;
            attackerDamage -= ICE_DEBUFF;
        }
        if (this.verifyIceDebuff(playerNotTurn.position, accessCode)) {
            response.defenderDebuff = ICE_DEBUFF;
            defenderDefense -= ICE_DEBUFF;
        }

        if (attackerDamage > defenderDefense) {
            playerNotTurn.health--;
            this.gameDataService.setPlayerDefender(accessCode, playerNotTurn);
            response.success = true;
            return response;
        }
        return response;
    }

    flee(accessCode: string): boolean {
        if (this.gameDataService.getPlayerAttacker(accessCode).fleeAttemptRemaining > 0) {
            if (Math.floor(Math.random() * EVADE_CHANCE) + 1 > D6) {
                return true;
            } else {
                let playerAttacker = this.gameDataService.getPlayerAttacker(accessCode);
                playerAttacker.fleeAttemptRemaining--;
                this.gameDataService.setPlayerAttacker(accessCode, playerAttacker);
            }
        }
        return false;
    }

    endTurn(accessCode: string, server: Server) {
        const currentPlayer: Character = this.gameDataService.getPlayerAttacker(accessCode);
        const nextPlayer = this.gameDataService.getPlayerDefender(accessCode);
        const nextTurnDuration: number = nextPlayer.fleeAttemptRemaining === 0 ? COMBAT_TURN_DURATION_NERF : COMBAT_TURN_DURATION;

        this.gameDataService.setPlayerAttacker(accessCode, this.gameDataService.getPlayerDefender(accessCode));
        this.gameDataService.setPlayerDefender(accessCode, currentPlayer);
        this.timerService.startCombatTimer(accessCode, server, nextTurnDuration, [currentPlayer.socketId, nextPlayer.socketId]);
    }
    resetPlayerHealth(accessCode: string) {
        let attacker = this.gameDataService.getPlayerAttacker(accessCode);
        let defender = this.gameDataService.getPlayerDefender(accessCode);
        attacker.health = attacker.maxHealth;
        defender.health = defender.maxHealth;
        this.gameDataService.setPlayerAttacker(accessCode, attacker);
        this.gameDataService.setPlayerDefender(accessCode, defender);
    }
    respawnPlayer(accessCode: string, player: Character) {
        const mapGrid = this.gameDataService.getGameMap(accessCode).mapGrid;
        const characterList = this.gameDataService.getPlayerList(accessCode);
        player.position = this.movementService.getFirstPossibleRespawnPosition(mapGrid, player.spawnPosition, player.position, characterList);
    }

    private decideInitiative(player1: Character, player2: Character, accessCode: string) {
        if (player1.speed >= player2.speed) {
            this.gameDataService.setPlayerAttacker(accessCode, player1);
            this.gameDataService.setPlayerDefender(accessCode, player2);
        } else {
            this.gameDataService.setPlayerAttacker(accessCode, player2);
            this.gameDataService.setPlayerDefender(accessCode, player1);
        }
    }

    private rollBonusDice(player: Character, combatSide: string): number {
        if ((combatSide === 'attacker' && player.d6Attribute === 'damage') || (combatSide === 'defender' && player.d6Attribute === 'defense')) {
            return Math.floor(Math.random() * D6) + 1;
        } else {
            return Math.floor(Math.random() * D4) + 1;
        }
    }

    private verifyIceDebuff(playerPosition: Coordinate, accessCode: string): boolean {
        const tile = this.gameDataService.getGameMapTile(accessCode, playerPosition);
        if (tile && tile.tileType === TileType.Ice) {
            return true;
        }
        return false;
    }
}
