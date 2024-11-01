import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RoomService } from '@app/services/room/room.service';
import { AdminService } from '@app/services/admin/admin.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { ServerMessage } from '@app/const/const-message';
import { GameViewService } from '../game-view/game-view.service';

@Injectable()
export class LobbyManagementService {
    constructor(
        private readonly roomService: RoomService,
        private readonly adminService: AdminService,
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
        const player: Character = {
            ...data.character,
            socketId: client.id,
            isAdmin: false,
        };
        client.join(data.accessCode);
        this.roomService.addPlayerToRoom(data.accessCode, player);
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        server.to(data.accessCode).emit(SocketEvent.PlayerJoined, players);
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

        this.roomService.assignSpawnPointsToPlayers(accessCode, this.gameViewService.getSpawnPoint());
        this.gameViewService.setCharacters(this.roomService.getPlayersInRoom(accessCode));

        if (result.success) {
            server.to(accessCode).emit(SocketEvent.GameStarted);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }
}
