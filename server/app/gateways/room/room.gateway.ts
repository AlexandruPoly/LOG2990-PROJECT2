import { ServerMessage } from '@app/const/const-message';
import { GameMap } from '@app/interfaces/game-map';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
@WebSocketGateway()
export class RoomGateway {
    @WebSocketServer()
    server: Server;

    // eslint-disable-next-line max-params
    constructor(
        private readonly roomService: RoomService,
        private readonly playerService: PlayerService,
        private readonly adminService: AdminService,
        private readonly gameViewService: GameViewService,
        private readonly combatService: CombatService,
        private readonly timeService: TimeService,
        private readonly timerService: TimerService,
        
    ) {}
    // on a besoin de ses services pour l'instant

    @SubscribeMessage(SocketEvent.endTurn)
    handleEndTurn(client: Socket, data: { accessCode: string; currentPlayerIndex: number  }) {
        const players = this.roomService.getPlayersInRoom(data.accessCode);

        if (data.currentPlayerIndex >= players.length - 1) 
            data.currentPlayerIndex = 0;
        else 
            data.currentPlayerIndex++;

        const activePlayerId = players[data.currentPlayerIndex].id;

        console.log('new active player id', activePlayerId);
        this.server.to(data.accessCode).emit(SocketEvent.turnChange, activePlayerId);
        this.timerService.startTurnTimer(this.server);
    }

    @SubscribeMessage(SocketEvent.startTurnTimer)
    handleStartTimer() {
        this.timerService.startTurnTimer(this.server);
    }

    @SubscribeMessage(SocketEvent.KickPlayer)
    handleKickPlayer(client: Socket, data: { accessCode: string; playerId: string }) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);

        if (result.success && result.playerSocketId) {
            this.server.to(data.accessCode).emit(SocketEvent.KickPlayer, data.playerId);
            this.server.to(result.playerSocketId).emit(SocketEvent.PlayerKicked, ServerMessage.PlayerKickedMessage);
        } else {
            client.emit(SocketEvent.AdminFailed, ServerMessage.PlayerNotFound);
        }
    }

    @SubscribeMessage(SocketEvent.CreateRoom)
    handleCreateRoom(client: Socket, data: { maxPlayers: number; character: Character }) {
        const { room, success } = this.roomService.createRoomWithAdmin(data.character.id, data.maxPlayers, {
            ...data.character,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit(SocketEvent.RoomCreated, room.accessCode);

            const players = this.roomService.getPlayersInRoom(room.accessCode);
            this.server.to(room.accessCode).emit(SocketEvent.PlayerJoined, players);
        } else {
            client.emit(SocketEvent.AdminFailed, ServerMessage.RoomCreationFailed);
        }
    }

    @SubscribeMessage(SocketEvent.IsRoomJoinable)
    handleIsRoomJoinable(client: Socket, accessCode: string) {
        const result = this.roomService.isRoomJoinable(accessCode);
        return result;
    }
    @SubscribeMessage(SocketEvent.JoinRoom)
    handleJoinRoom(client: Socket, data: { accessCode: string; character: Character }) {
        const player: Character = {
            ...data.character,
            socketId: client.id,
            isAdmin: false,
        };
        client.join(data.accessCode);
        this.roomService.addPlayerToRoom(data.accessCode, player);
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit(SocketEvent.PlayerJoined, players);
        return;
    }

    @SubscribeMessage(SocketEvent.LockRoom)
    handleLockRoom(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.lockRoom(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit(SocketEvent.RoomLocked, ServerMessage.RoomLocked);
        }
    }

    @SubscribeMessage(SocketEvent.UnlockRoom)
    handleUnlockRoom(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.unlockRoom(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit(SocketEvent.RoomUnlocked, ServerMessage.RoomUnlocked);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }

    @SubscribeMessage(SocketEvent.StartGame)
    handleStartGame(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.startGame(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit(SocketEvent.GameStarted);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }
    @SubscribeMessage(SocketEvent.RoomMessage)
    roomMessage(client: Socket, data: { accessCode: string; message: string; userName: string }) {
        this.server
            .to(data.accessCode)
            .emit(SocketEvent.RoomMessage, { message: data.message, sentTime: this.timeService.getCurrentTime(), userName: data.userName });
    }
    @SubscribeMessage(SocketEvent.GameViewInit)
    gameViewInit(client: Socket, gameMap: GameMap) {
        if (gameMap) {
            this.gameViewService.setGameMap(gameMap);
        }
        const gameMapConst = this.gameViewService.getGameMap();

        client.emit(SocketEvent.GameViewInitialized, gameMapConst);
    }

    @SubscribeMessage(SocketEvent.CombatStart)
    combatStart(client: Socket, data: { accessCode: string; playerOne: Character; playerTwo: Character; gameMap: GameMap }) {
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
        this.server.to([attackerPlayer.socketId, defenderPlayer.socketId]).emit(SocketEvent.CombatStarted, playerTurn.name);
        this.server.to(data.accessCode).emit(SocketEvent.LogMessage, {
            userName: data.playerOne.name,
            message: LogMessage.combatStart,
            sentTime: this.timeService.getCurrentTime(),
            userName2: data.playerTwo.name,
            is2PlayersToShow: true,
        });
    }
    @SubscribeMessage(SocketEvent.PlayerAttack)
    playerAttack() {
        const result = this.combatService.attack();

        const defenderName = result.defender.name;
        const defenderHealth = result.defender.health;
        const success = result.success;

        if (result.defender.health <= 0) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            this.server.to(result.playerOneSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            this.server.to(result.playerTwoSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            this.server.to(result.playerOneSocketId).emit(SocketEvent.LogMessage, {
                userName: result.attacker.name,
                message: LogMessage.combatEnd,
                sentTime: this.timeService.getCurrentTime(),
                userName2: result.defender.name,
                is2PlayersToShow: true,
            });
        } else {
            this.server.to([result.playerOneSocketId, result.playerTwoSocketId]).emit(SocketEvent.PlayerAttacked, {
                defenderName,
                defenderHealth,
                success,
                userName: this.combatService.playerTurn.name,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        }
    }
    @SubscribeMessage(SocketEvent.PlayerFlee)
    playerFlee() {
        const result = this.combatService.flee();
        const success = result.success;
        const player = this.roomService.getPlayerRoomAndIdBySocketId(result.playerOneSocketId);
        if (success) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            this.server.to(result.playerOneSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            this.server.to(result.playerTwoSocketId).emit(SocketEvent.CombatEnded, { playerMaxHealth, characterList });

            this.server.to(player.accessCode).emit(SocketEvent.LogMessage, {
                userName: result.character.name,
                message: LogMessage.combatFleeSucceed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        } else {
            const character = result.character;
            const fleeAttemptsRemaining = result.fleeAttemptsRemaining;
            this.server.to([result.playerTwoSocketId, result.playerOneSocketId]).emit(SocketEvent.PlayerFailFlee, {
                character,
                fleeAttemptsRemaining,
                userName: character.name,
                message: LogMessage.combatFleeFailed,
                sentTime: this.timeService.getCurrentTime(),
                userName2: this.combatService.playerNotTurn.name,
            });
        }
    }
    handleDisconnect(client: Socket) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId, playerName } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            if (roomDeleted) {
                this.server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.AdminLeftMessage);
                this.server.in(accessCode).socketsLeave(accessCode);
            } else {
                this.server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                    playerId,
                    message: ServerMessage.PlayerLeftMessage,
                    sentTime: this.timeService.getCurrentTime(),
                    userName: playerName,
                });
            }
        }
    }
}
