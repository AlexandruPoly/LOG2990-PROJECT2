import {
    COMBAT_TURN_DURATION,
    COMBAT_TURN_DURATION_NO_FLEE,
    FAKE_HEALTH_IS_ACTIVE,
    FAKE_HEALTH_NOT_ACTIVE,
    MAX_GAMES_WON,
} from '@app/const/const-values';
import { CombatService } from '@app/services/combat/combat.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';
import { TurnManagementService } from '../turn-management/turn-management.service';

@Injectable()
export class CombatManagementService {
    constructor(
        private readonly combatService: CombatService,
        private readonly gameDataService: GameDataService,
        private readonly turnManagementService: TurnManagementService,
    ) {}

    startCombatTimer(accessCode: string, playerSockets: string[], server: Server) {
        const countDown =
            this.gameDataService.getPlayerAttacker(accessCode).fleeAttemptRemaining === 0 ? COMBAT_TURN_DURATION_NO_FLEE : COMBAT_TURN_DURATION;
        this.turnManagementService.startCombatTurn(playerSockets, server, accessCode, countDown, () => this.handlePlayerAttack(server, accessCode));
    }

    handleCombatStart(accessCode: string, playerOne: Character, playerTwo: Character, server: Server) {
        const playerTurn = this.combatService.startCombatInitialize(playerOne, playerTwo, accessCode);
        this.startCombatTimer(accessCode, [playerOne.socketId, playerTwo.socketId], server);
        server
            .to([playerOne.socketId, playerTwo.socketId])
            .emit(SocketEvent.CombatStarted, { playerOne: playerTurn, playerTwo: this.gameDataService.getPlayerDefender(accessCode) });
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            userName: playerOne.name,
            message: LogMessage.CombatStart,
            sentTime: this.gameDataService.getCurrentTime(),
            userName2: playerTwo.name,
            is2PlayersToShow: true,
        });
    }

    handlePlayerAttack(server: Server, accessCode: string) {
        const response = this.combatService.attack(accessCode);
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);

        if (defender.health <= 0) {
            attacker.gamesWon++;
            this.combatService.respawnPlayer(accessCode, defender);

            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: attacker.name,
                message: LogMessage.CombatEnd,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: defender.name,
                is2PlayersToShow: true,
            });
            this.combatEnd(server, accessCode, attacker, defender);
        } else {
            server.to([attacker.socketId, defender.socketId]).emit(SocketEvent.PlayerAttacked, {
                attacker,
                defender,
                attackData: response,
                sentTime: this.gameDataService.getCurrentTime(),
            });
            this.combatService.endTurn(accessCode, server);
            this.startCombatTimer(accessCode, [attacker.socketId, defender.socketId], server);
        }
    }

    handlePlayerFlee(server: Server, accessCode: string) {
        const success = this.combatService.flee(accessCode);
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);

        if (success) {
            this.combatEnd(server, accessCode, attacker, defender);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: attacker.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: defender.name,
            });
        } else {
            server.to([attacker.socketId, defender.socketId]).emit(SocketEvent.PlayerFailFlee, {
                attacker,
                userName: attacker.name,
                message: LogMessage.CombatFleeFailed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: defender.name,
            });
            this.combatService.endTurn(accessCode, server);
            this.startCombatTimer(accessCode, [attacker.socketId, defender.socketId], server);
        }
    }
    combatEnd(server: Server, accessCode: string, playerOne: Character, playerTwo: Character) {
        this.gameDataService.setIsInCombat(accessCode, false);
        this.combatService.resetPlayerHealth(accessCode);
        if (playerOne.gamesWon === MAX_GAMES_WON) {
            server.to(accessCode).emit(SocketEvent.GameEnded, { playerWon: playerOne, playerList: this.gameDataService.getPlayerList(accessCode) });
            return;
        } else {
            let hasActivePlayerBeenDefeated = false;
            const activePlayerId = this.gameDataService.getActivePlayer(accessCode).id;

            if ((playerOne.health <= 0 && playerOne.id === activePlayerId) || (playerTwo.health <= 0 && playerTwo.id === activePlayerId))
                hasActivePlayerBeenDefeated = true;

            if (playerOne.health === FAKE_HEALTH_IS_ACTIVE || playerTwo.health === FAKE_HEALTH_IS_ACTIVE) {
                hasActivePlayerBeenDefeated = true;
            }

            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.CombatEnded, { playerOne, playerTwo });
            if (hasActivePlayerBeenDefeated) this.turnManagementService.endTurn(server, accessCode);
            else {
                this.turnManagementService.resumeTurnTimer(accessCode, server);
            }
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, this.gameDataService.getPlayerList(accessCode));
            // TODO
            //if (hasActivePlayerBeenDefeated) server.to(accessCode).emit(SocketEvent.TimerExpired, accessCode);
            //else this.timerService.resumeTimer(accessCode, server);
        }
    }

    handlePlayerExit(accessCode: string, playerData: Character, server: Server, isActivePlayer: boolean) {
        if (!this.gameDataService.getIsInCombat(accessCode)) return;
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);

        const fakeHealth = isActivePlayer ? FAKE_HEALTH_IS_ACTIVE : FAKE_HEALTH_NOT_ACTIVE;

        if (attacker.id === playerData.id) {
            defender.gamesWon++;
            attacker.health = fakeHealth;
            this.combatEnd(server, accessCode, defender, attacker);
        } else {
            attacker.gamesWon++;
            defender.health = fakeHealth;
            this.combatEnd(server, accessCode, attacker, defender);
        }
    }
}
