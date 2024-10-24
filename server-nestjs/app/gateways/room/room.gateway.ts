import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { AdminService } from '@app/services/admin/admin.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { RoomService } from '@app/services/room/room.service';
import { TimeService } from '@app/services/Time/time.service';
import { LogMessage } from '@common/cons-log';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import * as pako from 'pako';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: 'http://localhost:4200',
        credentials: true,
    },
})
@WebSocketGateway({ cors: true })
export class RoomGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private readonly roomService: RoomService,
        private readonly playerService: PlayerService,
        private readonly adminService: AdminService,
        private readonly gameViewService: GameViewService,
        private readonly combatService: CombatService,
        private readonly timeService: TimeService,
    ) {}

    @SubscribeMessage('kickPlayer')
    handleKickPlayer(client: Socket, data: { accessCode: string; playerId: string }) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);

        if (result.success && result.playerSocketId) {
            this.server.to(data.accessCode).emit('kickPlayer', data.playerId);
            this.server.to(result.playerSocketId).emit('playerKicked', 'Vous avez été exclus de la partie.');
        } else {
            client.emit('adminFailed', 'Joueur non-existant dans la salle');
        }
    }

    @SubscribeMessage('createRoom')
    handleCreateRoom(client: Socket, data: { maxPlayers: number; character: Character }) {
        const { room, success } = this.roomService.createRoomWithAdmin(data.character.id, data.maxPlayers, {
            ...data.character,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit('roomCreated', room.accessCode);

            const players = this.roomService.getPlayersInRoom(room.accessCode);
            this.server.to(room.accessCode).emit('playerJoined', players);
        } else {
            client.emit('adminFailed', 'Erreur lors de la création de la salle');
        }
    }

    @SubscribeMessage('isRoomJoinable')
    handleIsRoomJoinable(client: Socket, accessCode: string) {
        const result = this.roomService.isRoomJoinable(accessCode);
        return result;
    }
    @SubscribeMessage('joinRoom')
    handleJoinRoom(client: Socket, data: { accessCode: string; character: Character }) {
        const player: Character = {
            ...data.character,
            socketId: client.id,
            isAdmin: false,
        };
        client.join(data.accessCode);
        this.roomService.addPlayerToRoom(data.accessCode, player);
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit('playerJoined', players);
        return;
    }

    @SubscribeMessage('lockRoom')
    handleLockRoom(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.lockRoom(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit('roomLocked', "La salle a été vérouillée par l'administrateur.");
        }
    }

    @SubscribeMessage('unlockRoom')
    handleUnlockRoom(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.unlockRoom(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit('roomUnlocked', "La salle a été dévérouillée par l'administrateur.");
        } else {
            client.emit('adminFailed', result.reason);
        }
    }

    @SubscribeMessage('startGame')
    handleStartGame(client: Socket, accessCode: string) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.startGame(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit('gameStarted');
        } else {
            client.emit('adminFailed', result.reason);
        }
    }
    @SubscribeMessage('roomMessage')
    roomMessage(client: Socket, data: { accessCode: string; message: string; userName: string }) {
        this.server
            .to(data.accessCode)
            .emit('roomMessage', { message: data.message, userName: data.userName, sentTime: this.timeService.getCurrentTime() });
    }
    @SubscribeMessage('gameViewInit')
    gameViewInit(client: Socket, compressedData: Buffer) {
        if (compressedData) {
            const decompressedData = pako.inflate(compressedData, { to: 'string' });
            const data = JSON.parse(decompressedData);
            this.gameViewService.setGameMap(data.gameMap);
        }
        const gameMap = this.gameViewService.getGameMap();
        const compressedDataReturn = pako.deflate(JSON.stringify({ gameMap }));
        client.emit('gameViewInitialized', compressedDataReturn);
    }

    @SubscribeMessage('combatStart')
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
        this.server.to(attackerPlayer.socketId).emit('combatStarted', playerTurn.name);
        this.server.to(defenderPlayer.socketId).emit('combatStarted', playerTurn.name);
        this.server.to(data.accessCode).emit('logMessage', {
            playerName: data.playerOne.name,
            message: LogMessage.combatStart,
            sentTime: this.timeService.getCurrentTime(),
            playerName2: data.playerTwo.name,
        });
    }
    @SubscribeMessage('playerAttack')
    playerAttack(client: Socket) {
        const result = this.combatService.attack();

        const DefenderName = result.defender.name;
        const DefenderHealth = result.defender.health;
        const success = result.success;

        if (result.defender.health <= 0) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            this.server.to(result.playerOneSocketId).emit('combatEnded', { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            this.server.to(result.playerTwoSocketId).emit('combatEnded', { playerMaxHealth, characterList });
        } else {
            this.server.to([result.playerOneSocketId, result.playerTwoSocketId]).emit('playerAttacked', {
                DefenderName,
                DefenderHealth,
                success,
                playerName: this.combatService.playerTurn.name,
                sentTime: this.timeService.getCurrentTime(),
                playerName2: this.combatService.playerNotTurn.name,
            });        }
    }
    @SubscribeMessage('playerFlee')
    playerFlee(client: Socket) {
        const result = this.combatService.flee();
        const success = result.success;
        if (success) {
            const resetHealthPlayers = this.combatService.resetPlayersHealth();
            const characterList = this.gameViewService.getCharacters();
            let playerMaxHealth = resetHealthPlayers.playerOneMaxHealth;
            this.server.to(result.playerOneSocketId).emit('combatEnded', { playerMaxHealth, characterList });
            playerMaxHealth = resetHealthPlayers.playerTwoMaxHealth;
            this.server.to(result.playerTwoSocketId).emit('combatEnded', { playerMaxHealth, characterList });
        } else {
            const character = result.character;
            const fleeAttemptsRemaining = result.fleeAttemptsRemaining;
            this.server.to(result.playerOneSocketId).emit('playerFailFlee', { character, fleeAttemptsRemaining });
            this.server.to(result.playerTwoSocketId).emit('playerFailFlee', { character, fleeAttemptsRemaining });
        }
    }
    handleDisconnect(client: Socket) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId, playerName } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            if (roomDeleted) {
                this.server.to(accessCode).emit('roomDestroyed', "L'administrateur à quitté la partie.");
                this.server.in(accessCode).socketsLeave(accessCode);
            } else {
                this.server.to(accessCode).emit('playerLeft', playerId);
                this.server
                    .to(accessCode)
                    .emit('playerLeftMessage', { message: `a quitté la partie`, sentTime: this.timeService.getCurrentTime(), playerName });
            }
        }
    }
}
