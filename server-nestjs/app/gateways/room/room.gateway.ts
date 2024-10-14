import { WebSocketGateway, WebSocketServer, OnGatewayDisconnect, SubscribeMessage, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RoomService } from '@app/services/room.service';
import { Player } from '@app/interfaces/player';
import { PlayerService } from '@app/services/player.service';
import { AdminService } from '@app/services/admin.service';

@WebSocketGateway({
    cors: {
        origin: 'http://localhost:4200',
        credentials: true,
    },
})
export class RoomGateway implements OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(
        private readonly roomService: RoomService,
        private readonly playerService: PlayerService,
        private readonly adminService: AdminService,
    ) {}

    @SubscribeMessage('kickPlayer')
    handleKickPlayer(client: Socket,data: { accessCode: string; playerId: string }) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);

        if (result.success && result.playerSocketId) {
            this.server.to(data.accessCode).emit('playerKicked', data.playerId);
            this.server.to(result.playerSocketId).emit('actionFailed', 'Vous avez été exclus de la partie.');
        } else {
            client.emit('adminFailed', 'Joueur non-existant dans la salle');
        }
    }

    @SubscribeMessage('createRoom')
    handleCreateRoom(client: Socket, data: { maxPlayers: number; player: Player }) {
      
        const { room, success } = this.roomService.createRoomWithAdmin(data.player.id, data.maxPlayers, {
            ...data.player,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit('roomCreated', room.accessCode);

            const players = this.roomService.getPlayersInRoom(room.accessCode);
            this.server.to(room.accessCode).emit('playerJoined',players);
        } else {
            client.emit('adminFailed', 'Erreur lors de la création de la salle');
        }
    }

    @SubscribeMessage('joinRoom')
    handleJoinRoom(client: Socket, data: { accessCode: string; player: Player }) {
        const player: Player = {
            ...data.player,
            socketId: client.id,
            isAdmin: false,
        };

        const result = this.roomService.joinRoom(data.accessCode, player);

        if (!result.success) {
            client.emit('actionFailed', result.reason);
            return;
        }

        client.join(data.accessCode);

        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit('playerJoined', players);

        const room = this.roomService.getRoom(data.accessCode);
        if (room && room.maxPlayers === room.players.length) {
            room.isLocked = true;
            this.server.to(data.accessCode).emit('roomLocked', 'La salle est pleine et a été vérouillée.',
            );
        }
    }

    @SubscribeMessage('lockRoom')
    handleLockRoom(client: Socket, accessCode: string ) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.lockRoom(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit('roomLocked', "La salle a été vérouillée par l'administrateur.",
            );
        }
    }

    @SubscribeMessage('unlockRoom')
    handleUnlockRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string }) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.unlockRoom(playerId, data.accessCode);

        if (result.success) {
            this.server.to(data.accessCode).emit('roomUnlocked', "La salle a été dévérouillée par l'administrateur.",
          );
        } else {
            client.emit('adminFailed', result.reason);
        }
    }

    @SubscribeMessage('startGame')
    handleStartGame(client: Socket, accessCode: string ) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.startGame(playerId, accessCode);

        if (result.success) {
            this.server.to(accessCode).emit('gameStarted', 'La partie est déjà commencée.',
            );
        } else {
            client.emit('adminFailed',result.reason);
        }
    }
    @SubscribeMessage('roomMessage')
    roomMessage(client: Socket, data: {accessCode: string, message: string, username: string}) {
      const sentTime = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
        this.server.to(data.accessCode).emit('roomMessage', {message: data.message, username: data.username, sentTime: sentTime});
    }
    handleDisconnect(client: Socket) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {

            const { accessCode, playerId } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            
            if (roomDeleted) {
                this.server.to(accessCode).emit('actionFailed', "L'administrateur à quitté la partie.",
                );
                this.server.in(accessCode).socketsLeave(accessCode);
            } else {
                this.server.to(accessCode).emit('playerLeft', playerId);
            }
            
        }
    }

}
