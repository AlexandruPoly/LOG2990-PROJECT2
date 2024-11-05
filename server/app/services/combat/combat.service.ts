import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NERF, D4, D6, EVADE_CHANCE, ICE_DEBUFF } from '@app/const/const-values';
import { AttackData } from '@app/interfaces/game-data';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class CombatService {
    constructor(
        private gameViewService: GameViewService,
        private timerService: TimerService,
        private movementService: MovementService,
    ) {}

    startCombatInitialize(player1: Character, player2: Character, accessCode: string): Character {
        player1.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        player2.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        this.decideInitiative(player1, player2, accessCode);
        return this.gameViewService.getPlayerOne(accessCode);
    }

    attack(accessCode: string): AttackData {
        const response: AttackData = { success: false, attackerDice: 0, defenderDice: 0 };
        const playerTurn: Character = this.gameViewService.getPlayerOne(accessCode);
        const playerNotTurn: Character = this.gameViewService.getPlayerTwo(accessCode);
        let attackerDamage: number = playerTurn.damage;
        let defenderDefense: number = playerNotTurn.defense;

        response.attackerDice = this.rollBonusDice(playerTurn, 'attacker');
        response.defenderDice = this.rollBonusDice(playerNotTurn, 'defender');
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
            this.gameViewService.decrementLifePlayer2(accessCode);
            response.success = true;
            return response;
        }
        return response;
    }

    flee(accessCode: string): boolean {
        if (this.gameViewService.getPlayerOne(accessCode).fleeAttemptRemaining > 0) {
            if (Math.floor(Math.random() * EVADE_CHANCE) + 1 > D6) {
                return true;
            } else {
                this.gameViewService.decrementFleeAttemptPlayer1(accessCode);
            }
        }
        return false;
    }

    endTurn(accessCode: string, server: Server) {
        const currentPlayer: Character = this.gameViewService.getPlayerOne(accessCode);
        const nextPlayer = this.gameViewService.getPlayerTwo(accessCode);
        const nextTurnDuration: number = nextPlayer.fleeAttemptRemaining === 0 ? COMBAT_TURN_DURATION_NERF : COMBAT_TURN_DURATION;

        this.gameViewService.setPlayerOne(accessCode, this.gameViewService.getPlayerTwo(accessCode));
        this.gameViewService.setPlayerTwo(accessCode, currentPlayer);
        this.timerService.startCombatTimer(accessCode, server, nextTurnDuration, [currentPlayer.socketId, nextPlayer.socketId]);
    }
    resetPlayerHealth(accessCode: string) {
        this.gameViewService.resetPlayerHealth(accessCode);
    }
    respawnPlayer(accessCode: string, player: Character) {
        const mapGrid = this.gameViewService.getGameMap(accessCode).mapGrid;
        const characterList = this.gameViewService.getPlayerList(accessCode);
        player.position = this.movementService.getFirstPossibleRespawnPosition(mapGrid, player.spawnPosition, player.position, characterList);
    }

    private decideInitiative(player1: Character, player2: Character, accessCode: string) {
        if (player1.speed >= player2.speed) {
            this.gameViewService.setPlayerOne(accessCode, player1);
            this.gameViewService.setPlayerTwo(accessCode, player2);
        } else {
            this.gameViewService.setPlayerOne(accessCode, player2);
            this.gameViewService.setPlayerTwo(accessCode, player1);
        }
    }

    private rollBonusDice(player: Character, role: string): number {
        if (role === 'attacker') {
            if (player.d4Attribute === 'damage') {
                return Math.floor(Math.random() * D4) + 1;
            } else {
                return Math.floor(Math.random() * D6) + 1;
            }
        } else {
            if (player.d4Attribute === 'defense') {
                return Math.floor(Math.random() * D4) + 1;
            } else {
                return Math.floor(Math.random() * D6) + 1;
            }
        }
    }

    private verifyIceDebuff(playerPosition: Coordinate, accessCode: string): boolean {
        if (this.gameViewService.getGameMapTile(accessCode, playerPosition).tileType === TileType.Ice) {
            return true;
        }
        return false;
    }
}
