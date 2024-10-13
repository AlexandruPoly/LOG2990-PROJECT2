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
    handleKickPlayer(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string; playerId: string }) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);

        if (result.success && result.playerSocketId) {
            this.server.to(data.accessCode).emit('playerKicked', { playerId: data.playerId });
            this.server.to(result.playerSocketId).emit('actionFailed', { message: 'Vous avez été exclus de la partie.' });
        } else {
            client.emit('adminFailed', { message: 'Joueur non-existant dans la salle' });
        }
    }

    @SubscribeMessage('createRoom')
    handleCreateRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { organizerId: string; maxPlayers: number; player: Player }) {
        const { room, success } = this.roomService.createRoomWithAdmin(data.organizerId, data.maxPlayers, {
            ...data.player,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit('roomCreated', { accessCode: room.accessCode });

            const players = this.roomService.getPlayersInRoom(room.accessCode);
            this.server.to(room.accessCode).emit('playerJoined', { players });
        } else {
            client.emit('adminFailed', { message: 'Erreur lors de la création de la salle' });
        }
    }

    @SubscribeMessage('joinRoom')
    handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string; player: Player }) {
        const player: Player = {
            ...data.player,
            socketId: client.id,
            isAdmin: false,
        };

        const result = this.roomService.joinRoom(data.accessCode, player);

        if (!result.success) {
            client.emit('actionFailed', { message: result.reason });
            return;
        }

        client.join(data.accessCode);

        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit('playerJoined', { players });

        const room = this.roomService.getRoom(data.accessCode);
        if (room && room.maxPlayers === room.players.length) {
            room.isLocked = true;
            this.server.to(data.accessCode).emit('roomLocked', {
                message: 'La salle est pleine et a été vérouillée.',
            });
        }
    }

    @SubscribeMessage('lockRoom')
    handleLockRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string }) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.lockRoom(playerId, data.accessCode);

        if (result.success) {
            this.server.to(data.accessCode).emit('roomLocked', {
                message: "La salle a été vérouillée par l'administrateur.",
            });
        }
    }

    @SubscribeMessage('unlockRoom')
    handleUnlockRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string }) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.unlockRoom(playerId, data.accessCode);

        if (result.success) {
            this.server.to(data.accessCode).emit('roomUnlocked', {
                message: "La salle a été dévérouillée par l'administrateur.",
            });
        } else {
            client.emit('adminFailed', { message: result.reason });
        }
    }

    @SubscribeMessage('startGame')
    handleStartGame(@ConnectedSocket() client: Socket, @MessageBody() data: { accessCode: string }) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);

        const result = this.adminService.startGame(playerId, data.accessCode);

        if (result.success) {
            this.server.to(data.accessCode).emit('gameStarted', {
                message: 'La partie est déjà commencée.',
            });
        } else {
            client.emit('adminFailed', { message: result.reason });
        }
    }

    handleDisconnect(client: Socket) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);

            if (roomDeleted) {
                this.server.to(accessCode).emit('actionFailed', {
                    message: "L'administrateur à quitté la partie.",
                });
                this.server.in(accessCode).socketsLeave(accessCode);
            } else {
                this.server.to(accessCode).emit('playerLeft', { playerId });
            }
        }
    }
}
