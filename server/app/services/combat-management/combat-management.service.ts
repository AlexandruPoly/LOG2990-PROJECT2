import { COMBAT_TURN_DURATION, FAKE_HEALTH_IS_ACTIVE, FAKE_HEALTH_NOT_ACTIVE, MAX_GAMES_WON } from '@app/const/const-values';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class CombatManagementService {
    constructor(
        private readonly combatService: CombatService,
        private readonly gameViewService: GameViewService,
        private readonly timeService: TimeService,
        private readonly timerService: TimerService,
    ) {}

    startCombatTimer(accessCode: string, playerSockets : string[], server: Server) {
        const timer = this.timerService.getTimer(accessCode);
        this.timerService.startTimer(playerSockets, server, timer, () => this.handlePlayerAttack(server, accessCode));
    }

    handleCombatStart(accessCode: string, playerOne: Character, playerTwo: Character, server: Server) {
        const playerTurn = this.combatService.startCombatInitialize(playerOne, playerTwo, accessCode);
        const timer = this.timerService.getTimer(accessCode);
        
        this.timerService.pauseTimer(timer);
        this.timerService.setCountDown(timer, COMBAT_TURN_DURATION);
        this.startCombatTimer(accessCode, [playerOne.socketId, playerTwo.socketId], server);
       
        server
            .to([playerOne.socketId, playerTwo.socketId])
            .emit(SocketEvent.CombatStarted, { playerOne: playerTurn, playerTwo: this.gameViewService.getPlayerTwo(accessCode) });
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            userName: playerOne.name,
            message: LogMessage.CombatStart,
            sentTime: this.timeService.getCurrentTime(),
            userName2: playerTwo.name,
            is2PlayersToShow: true,
        });
    }

    handlePlayerAttack(server: Server, accessCode: string) {
        const response = this.combatService.attack(accessCode);
        const attacker = this.gameViewService.getPlayerOne(accessCode);
        const defender = this.gameViewService.getPlayerTwo(accessCode);

        if (defender.health <= 0) {
            attacker.gamesWon++;
            this.combatService.respawnPlayer(accessCode, defender);

            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: attacker.name,
                message: LogMessage.CombatEnd,
                sentTime: this.timeService.getCurrentTime(),
                userName2: defender.name,
                is2PlayersToShow: true,
            });
            this.combatEnd(server, accessCode, attacker, defender);
        } else {
            server.to([attacker.socketId, defender.socketId]).emit(SocketEvent.PlayerAttacked, {
                attacker,
                defender,
                attackData: response,
                sentTime: this.timeService.getCurrentTime(),
            });
            this.combatService.endTurn(accessCode, server);
            this.startCombatTimer(accessCode, [attacker.socketId, defender.socketId], server);
        }
    }

    handlePlayerFlee(server: Server, accessCode: string) {
        const success = this.combatService.flee(accessCode);
        const playerOne = this.gameViewService.getPlayerOne(accessCode);
        const playerTwo = this.gameViewService.getPlayerTwo(accessCode);

        if (success) {
            this.combatEnd(server, accessCode, playerOne, playerTwo);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: playerOne.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: playerTwo.name,
            });
        } else {
            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.PlayerFailFlee, {
                playerOne,
                userName: playerOne.name,
                message: LogMessage.CombatFleeFailed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: playerTwo.name,
            });
            this.combatService.endTurn(accessCode, server);
            this.startCombatTimer(accessCode, [playerOne.socketId, playerTwo.socketId], server);
        }
    }
    combatEnd(server: Server, accessCode: string, playerOne: Character, playerTwo: Character) {
        this.gameViewService.setIsInCombat(accessCode, false);
        if (playerOne.gamesWon === MAX_GAMES_WON) {
            this.gameViewService.resetPlayerHealth(accessCode);
            server.to(accessCode).emit(SocketEvent.GameEnded, { playerWon: playerOne, playerList: this.gameViewService.getPlayerList(accessCode) });
            return;
        } else {
            let hasActivePlayerBeenDefeated = false;
            const activePlayer = this.gameViewService.getActivePlayerId(accessCode);

            if ((playerOne.health <= 0 && playerOne.id === activePlayer) || (playerTwo.health <= 0 && playerTwo.id === activePlayer))
                hasActivePlayerBeenDefeated = true;

            if (playerOne.health === FAKE_HEALTH_IS_ACTIVE || playerTwo.health === FAKE_HEALTH_IS_ACTIVE) hasActivePlayerBeenDefeated = true;

            this.gameViewService.resetPlayerHealth(accessCode);
            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.CombatEnded, { playerOne, playerTwo });
            this.gameViewService.setPlayerOne(accessCode, playerOne);
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, { playerList: this.gameViewService.getPlayerList(accessCode) });
            // TODO
            //if (hasActivePlayerBeenDefeated) server.to(accessCode).emit(SocketEvent.TimerExpired, accessCode);
            //else this.timerService.resumeTimer(accessCode, server);
        }
    }

    handlePlayerExit(accessCode: string, playerData: Character, server: Server, isActivePlayer: boolean) {
        if (!this.gameViewService.getIsInCombat(accessCode)) return;

        const playerOne = this.gameViewService.getPlayerOne(accessCode);
        const playerTwo = this.gameViewService.getPlayerTwo(accessCode);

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
