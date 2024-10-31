import { GameMap } from '@app/interfaces/game-map';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Socket, Server } from 'socket.io';

@Injectable()
export class CombatManagementService {
    constructor(
        private readonly combatService: CombatService,
        private readonly roomService: RoomService,
        private readonly gameViewService: GameViewService,
        private readonly timeService: TimeService,
    ) {}

    handleCombatStart(client: Socket, data: { accessCode: string; playerOne: Character; playerTwo: Character; gameMap: GameMap }, server: Server) {
        const room = this.roomService.getRoom(data.accessCode);
        const attackerPlayer = room.players.find((p) => p.id === data.playerOne.id);
        const defenderPlayer = room.players.find((p) => p.id === data.playerTwo.id);
        const playerTurn = this.combatService.startCombatInitialize(
            data.playerOne,
            data.playerTwo,
            data.gameMap,
            attackerPlayer.socketId,
            defenderPlayer.socketId,
        );
        server.to([attackerPlayer.socketId, defenderPlayer.socketId]).emit(SocketEvent.CombatStarted, playerTurn.name);
        server.to(data.accessCode).emit(SocketEvent.LogMessage, {
            userName: data.playerOne.name,
            message: LogMessage.combatStart,
            sentTime: this.timeService.getCurrentTime(),
            userName2: data.playerTwo.name,
            is2PlayersToShow: true,
        });
    }

    handlePlayerAttack(server: Server) {
        const result = this.combatService.attack();

        const defenderName = result.defender.name;
        const defenderHealth = result.defender.health;
        const success = result.success;

        if (result.defender.health <= 0) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            server.to(result.playerOneSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            server.to(result.playerTwoSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            server.to(result.playerOneSocketId).emit(SocketEvent.LogMessage, {
                userName: result.attacker.name,
                message: LogMessage.combatEnd,
                sentTime: this.timeService.getCurrentTime(),
                userName2: result.defender.name,
                is2PlayersToShow: true,
            });
        } else {
            server.to([result.playerOneSocketId, result.playerTwoSocketId]).emit(SocketEvent.PlayerAttacked, {
                defenderName,
                defenderHealth,
                success,
                userName: this.combatService.playerTurn.name,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        }
    }

    handlePlayerFlee(server: Server) {
        const result = this.combatService.flee();
        const success = result.success;
        const player = this.roomService.getPlayerRoomAndIdBySocketId(result.playerOneSocketId);
        if (success) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            server.to(result.playerOneSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            server.to(result.playerTwoSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });

            server.to(player.accessCode).emit(SocketEvent.LogMessage, {
                userName: result.character.name,
                message: LogMessage.combatFleeSucceed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        } else {
            const character = result.character;
            const fleeAttemptsRemaining = result.fleeAttemptsRemaining;
            server.to([result.playerTwoSocketId, result.playerOneSocketId]).emit(SocketEvent.PlayerFailFlee, {
                character,
                fleeAttemptsRemaining,
                userName: character.name,
                message: LogMessage.combatFleeFailed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        }
    }
}
