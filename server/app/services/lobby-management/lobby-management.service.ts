import { ServerMessage } from '@app/const/const-message';
import { AdminService } from '@app/services/admin/admin.service';
import { RoomService } from '@app/services/room/room.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { PlayerService } from '@app/services/player/player.service';
import { TimeService } from '@app/services/time/time.service';

@Injectable()
export class LobbyManagementService {
    constructor(
        private readonly roomService: RoomService,
        private readonly adminService: AdminService,
        private readonly timeService: TimeService,
        private readonly playerService: PlayerService,
        private readonly gameViewService: GameViewService,
    ) {}

    kickPlayer(client: Socket, data: { accessCode: string; playerId: string }, server: Server) {
        const adminId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.kickPlayer(adminId, data.accessCode, data.playerId);

        if (result.success && result.playerSocketId) {
            server.to(data.accessCode).emit(SocketEvent.KickPlayer, data.playerId);
            server.to(result.playerSocketId).emit(SocketEvent.PlayerKicked, ServerMessage.PlayerKickedMessage);
        } else {
            client.emit(SocketEvent.AdminFailed, ServerMessage.PlayerNotFound);
        }
    }

    createRoom(client: Socket, data: { maxPlayers: number; character: Character }, server: Server) {
        data.character.socketId = client.id;
        const { room, success } = this.roomService.createRoomWithAdmin(data.character.id, data.maxPlayers, {
            ...data.character,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit(SocketEvent.RoomCreated, room.accessCode);

            const players = this.roomService.getPlayersInRoom(room.accessCode);
            server.to(room.accessCode).emit(SocketEvent.PlayerJoined, players);
        } else {
            client.emit(SocketEvent.AdminFailed, ServerMessage.RoomCreationFailed);
        }
    }

    isRoomJoinable(accessCode: string) {
        return this.roomService.isRoomJoinable(accessCode);
    }

    joinRoom(client: Socket, data: { accessCode: string; character: Character }, server: Server) {
        data.character.socketId = client.id;
        const success = this.roomService.addPlayerToRoom(data.accessCode, data.character);
        if (success) {
            client.join(data.accessCode);
            const players = this.roomService.getPlayersInRoom(data.accessCode);
            server.to(data.accessCode).emit(SocketEvent.PlayerJoined, players);
        }
    }

    lockRoom(client: Socket, accessCode: string, server: Server) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.lockRoom(playerId, accessCode);

        if (result.success) {
            server.to(accessCode).emit(SocketEvent.RoomLocked, ServerMessage.RoomLocked);
        }
    }

    unlockRoom(client: Socket, accessCode: string, server: Server) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.unlockRoom(playerId, accessCode);

        if (result.success) {
            server.to(accessCode).emit(SocketEvent.RoomUnlocked, ServerMessage.RoomUnlocked);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }

    startGame(client: Socket, accessCode: string, server: Server) {
        const playerId = this.roomService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.startGame(playerId, accessCode);

        // this.roomService.assignSpawnPointsToPlayers(accessCode, this.gameViewService.getSpawnPoint());
        // this.gameViewService.setCharacters(this.roomService.getPlayersInRoom(accessCode));

        if (result.success) {
            this.gameViewService.setPlayerList(accessCode, this.roomService.getPlayersInRoom(accessCode));
            server.to(accessCode).emit(SocketEvent.GameStarted);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }

    sendRoomMessage(client: Socket, data: { accessCode: string; message: string }, server: Server) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        const playerName = playerData?.playerName || 'Unknown';

        server.to(data.accessCode).emit(SocketEvent.RoomMessage, {
            message: data.message,
            sentTime: this.timeService.getCurrentTime(),
            userName: playerName,
        });
    }

    handleDisconnect(client: Socket, server: Server) {
        const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
        if (playerData) {
            const { accessCode, playerId, playerName } = playerData;
            const roomDeleted = this.playerService.handlePlayerDisconnect(accessCode, playerId);
            if (roomDeleted) {
                server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.AdminLeftMessage);
                server.in(accessCode).socketsLeave(accessCode);
            } else {
                server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                    playerId,
                    message: ServerMessage.PlayerLeftMessage,
                    sentTime: this.timeService.getCurrentTime(),
                    userName: playerName,
                });
            }
        }
    }
}
