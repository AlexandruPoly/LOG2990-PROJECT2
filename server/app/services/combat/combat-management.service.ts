import { COMBAT_TURN_DURATION, FAKE_HEALTH_IS_ACTIVE, FAKE_HEALTH_NOT_ACTIVE, MAX_GAMES_WON } from '@app/const/const-values';
import { CombatService } from '@app/services/combat/combat.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameDataService } from '../game-data/game-data.service';

@Injectable()
export class CombatManagementService {
    constructor(
        private readonly combatService: CombatService,
        private readonly gameDataService: GameDataService,
        private readonly timerService: TimerService,
    ) {}

    handleCombatStart(accessCode: string, playerOne: Character, playerTwo: Character, server: Server) {
        this.timerService.pauseTurnTimer(accessCode);
        this.timerService.startCombatTimer(accessCode, server, COMBAT_TURN_DURATION, [playerOne.socketId, playerTwo.socketId]);
        const playerTurn = this.combatService.startCombatInitialize(playerOne, playerTwo, accessCode);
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
        }
    }

    handlePlayerFlee(server: Server, accessCode: string) {
        const success = this.combatService.flee(accessCode);
        const playerOne = this.gameDataService.getPlayerAttacker(accessCode);
        const playerTwo = this.gameDataService.getPlayerDefender(accessCode);

        if (success) {
            this.combatEnd(server, accessCode, playerOne, playerTwo);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: playerOne.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: playerTwo.name,
            });
        } else {
            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.PlayerFailFlee, {
                playerOne,
                userName: playerOne.name,
                message: LogMessage.CombatFleeFailed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: playerTwo.name,
            });
            this.combatService.endTurn(accessCode, server);
        }
    }
    combatEnd(server: Server, accessCode: string, playerOne: Character, playerTwo: Character) {
        this.gameDataService.setIsInCombat(accessCode, false);
        if (playerOne.gamesWon === MAX_GAMES_WON) {
            this.combatService.resetPlayerHealth(accessCode);
            server.to(accessCode).emit(SocketEvent.GameEnded, { playerWon: playerOne, playerList: this.gameDataService.getPlayerList(accessCode) });
            return;
        } else {
            let hasActivePlayerBeenDefeated = false;
            const activePlayer = this.gameDataService.getActivePlayer(accessCode).id;

            if ((playerOne.health <= 0 && playerOne.id === activePlayer) || (playerTwo.health <= 0 && playerTwo.id === activePlayer))
                hasActivePlayerBeenDefeated = true;

            if (playerOne.health === FAKE_HEALTH_IS_ACTIVE || playerTwo.health === FAKE_HEALTH_IS_ACTIVE) hasActivePlayerBeenDefeated = true;

            this.combatService.resetPlayerHealth(accessCode);
            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.CombatEnded, { playerOne, playerTwo });
            this.gameDataService.setPlayerAttacker(accessCode, playerOne);
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, { playerList: this.gameDataService.getPlayerList(accessCode) });
            if (hasActivePlayerBeenDefeated) server.to(accessCode).emit(SocketEvent.TimerExpired, accessCode);
            else this.timerService.resumeTimer(accessCode, server);
        }
    }

    handlePlayerExit(accessCode: string, playerData: Character, server: Server, isActivePlayer: boolean) {
        if (!this.gameDataService.getIsInCombat(accessCode)) return;

        const playerOne = this.gameDataService.getPlayerAttacker(accessCode);
        const playerTwo = this.gameDataService.getPlayerDefender(accessCode);

        const fakeHealth = isActivePlayer ? FAKE_HEALTH_IS_ACTIVE : FAKE_HEALTH_NOT_ACTIVE;

        if (playerOne.id === playerData.id) {
            playerTwo.gamesWon++;
            playerOne.health = fakeHealth;
            this.combatEnd(server, accessCode, playerTwo, playerOne);
        } else {
            playerOne.gamesWon++;
            playerTwo.health = fakeHealth;
            this.combatEnd(server, accessCode, playerOne, playerTwo);
        }
    }
}
