import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NO_FLEE, MAX_GAMES_WON } from '@app/const/const-values';
import { CombatService } from '@app/services/combat/combat.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Server } from 'socket.io';

@Injectable()
export class CombatManagementService {
    constructor(
        private readonly combatService: CombatService,
        private readonly gameDataService: GameDataService,
        private readonly turnManagementService: TurnManagementService,
        private readonly eventEmitter: EventEmitter2,
    ) {}

    startCombatTimer(accessCode: string, playerSockets: string[], server: Server) {
        const countDown =
            this.gameDataService.getPlayerAttacker(accessCode).fleeAttemptRemaining === 0 ? COMBAT_TURN_DURATION_NO_FLEE : COMBAT_TURN_DURATION;
        this.turnManagementService.startCombatTurn(playerSockets, server, accessCode, countDown, () => this.handlePlayerAttack(server, accessCode));
    }

    handleCombatStart(accessCode: string, playerOne: Character, playerTwo: Character, server: Server) {
        const playerTurn = this.combatService.startCombatInitialize(playerOne, playerTwo, accessCode);
        this.gameDataService.setIsInCombat(accessCode, true);
        this.turnManagementService.pauseTurnTimer(accessCode);
        this.startCombatTimer(accessCode, [playerOne.socketId, playerTwo.socketId], server);
        server
            .to([playerOne.socketId, playerTwo.socketId])
            .emit(SocketEvent.CombatStarted, { playerOne: playerTurn, playerTwo: this.gameDataService.getPlayerDefender(accessCode) });
        this.emitToVPStartCombat(playerTurn, this.gameDataService.getPlayerDefender(accessCode));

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

            this.combatService.dropAllItems(accessCode, defender);
            this.combatService.respawnPlayer(accessCode, defender);
            server.to(accessCode).emit(SocketEvent.ItemsOnMapChanged, { gameMap: this.gameDataService.getGameMap(accessCode) });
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
            this.emitToVPChangeTurn(attacker, defender);
            this.combatService.endTurn(accessCode);
            this.startCombatTimer(accessCode, [attacker.socketId, defender.socketId], server);
        }
    }

    handlePlayerFlee(server: Server, accessCode: string) {
        const success = this.combatService.flee(accessCode);
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);

        if (success) {
            attacker.playerStat.totalFlee++;
            this.combatEnd(server, accessCode, attacker, defender);
            server.to(accessCode).emit(SocketEvent.LogMessage, {
                userName: attacker.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: defender.name,
            });
        } else {
            server.to([attacker.socketId, defender.socketId]).emit(SocketEvent.PlayerFailFlee, {
                playerOne: attacker,
                userName: attacker.name,
                message: LogMessage.CombatFleeFailed,
                sentTime: this.gameDataService.getCurrentTime(),
                userName2: defender.name,
            });
            this.emitToVPChangeTurn(attacker, defender);
            this.combatService.endTurn(accessCode);
            this.startCombatTimer(accessCode, [attacker.socketId, defender.socketId], server);
        }
    }

    combatEnd(server: Server, accessCode: string, playerOne: Character, playerTwo: Character) {
        const activePlayerId = this.gameDataService.getActivePlayer(accessCode).id;

        this.gameDataService.setIsInCombat(accessCode, false);
        this.combatService.resetPlayerHealth(accessCode);
        if (playerOne.playerStat.totalWin === MAX_GAMES_WON) {
            server.to(accessCode).emit(SocketEvent.GameEnded, {
                playerWon: playerOne,
                playerList: this.gameDataService.getPlayerList(accessCode),
                gameStats: this.gameDataService.getGameStats(accessCode),
            });
            this.turnManagementService.startEndGameTimer(server, accessCode);
            return;
        } else {
            server.to([playerOne.socketId, playerTwo.socketId]).emit(SocketEvent.CombatEnded, { playerOne, playerTwo });
            if (playerTwo.id === activePlayerId) this.turnManagementService.endTurn(server, accessCode);
            else this.turnManagementService.resumeTurnTimer(accessCode, server);
            server.to(accessCode).emit(SocketEvent.UpdatePlayerList, this.gameDataService.getPlayerList(accessCode));
        }
    }

    combatEndByDisconnect(server: Server, accessCode: string, playerQuit: Character, playerWon: Character) {
        this.gameDataService.setIsInCombat(accessCode, false);
        this.combatService.resetPlayerHealth(accessCode);
        const playerList = this.gameDataService.getPlayerList(accessCode);
        const playerIndex = playerList.findIndex((player) => player.id === playerQuit.id);
        if (this.gameDataService.getActivePlayerIndex(accessCode) >= playerIndex) {
            this.gameDataService.changeActivePlayerIndex(accessCode, -1);
        }
        server.to(accessCode).emit(SocketEvent.LogMessage, {
            username: playerWon.name,
            message: LogMessage.CombatEndByDisconnect,
            sentTime: this.gameDataService.getCurrentTime(),
            userName2: playerQuit.name,
            is2PlayersToShow: true,
        });
        this.combatService.dropAllItems(accessCode, playerQuit);
        server.to(accessCode).emit(SocketEvent.ItemsOnMapChanged, { gameMap: this.gameDataService.getGameMap(accessCode) });
        server.to([playerWon.socketId]).emit(SocketEvent.CombatEnded, { playerOne: playerWon, playerTwo: playerQuit });
    }

    handlePlayerExit(accessCode: string, playerData: Character, server: Server) {
        this.combatService.dropAllItems(accessCode, playerData);
        if (!this.gameDataService.getIsInCombat(accessCode)) return;
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);
        if (attacker.id === playerData.id) {
            defender.playerStat.totalWin++;
            this.combatEndByDisconnect(server, accessCode, attacker, defender);
        } else {
            attacker.playerStat.totalWin++;
            this.combatEndByDisconnect(server, accessCode, defender, attacker);
        }
    }

    emitToVPStartCombat(playerOne: Character, playerTwo: Character) {
        if (playerOne.isVirtual) {
            this.eventEmitter.emit(SocketEvent.CombatStart, { playerID: playerOne.id, isStarting: true });
        }
        if (playerTwo.isVirtual) {
            this.eventEmitter.emit(SocketEvent.CombatStart, { playerID: playerTwo.id, isStarting: false });
        }
    }

    emitToVPChangeTurn(attacker: Character, defender: Character) {
        if (attacker.isVirtual) {
            this.eventEmitter.emit(SocketEvent.ChangeCombatPlayer, attacker.id, attacker);
        }
        if (defender.isVirtual) {
            this.eventEmitter.emit(SocketEvent.ChangeCombatPlayer, defender.id, defender);
        }
    }
}
