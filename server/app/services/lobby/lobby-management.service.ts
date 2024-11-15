import { ServerMessage } from '@app/const/const-message';
import { AdminService } from '@app/services/admin/admin.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { LobbyService } from '@app/services/lobby/lobby.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Skin } from '@common/skin';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameViewManagementService } from '../game-view-management/game-view-management.service';
import { VirtualPlayerLobbyService } from '../virtual-player/virtual-player-lobby/virtual-player-lobby.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class LobbyManagementService {
    constructor(
        private readonly lobbyService: LobbyService,
        private readonly adminService: AdminService,
        private readonly gameDataService: GameDataService,
        private readonly gameViewManager: GameViewManagementService,
        private readonly virtualPlayerLobbyService: VirtualPlayerLobbyService,
        private readonly eventEmitter: EventEmitter2,
    ) {}

    kickPlayer(client: Socket, data: { accessCode: string; playerId: string }, server: Server) {
        const adminId = this.lobbyService.getPlayerIdBySocketId(client.id);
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

        const { room, success } = this.lobbyService.createRoomWithAdmin(data.character.id, data.maxPlayers, {
            ...data.character,
            socketId: client.id,
        });

        if (success) {
            client.join(room.accessCode);
            client.emit(SocketEvent.RoomCreated, room.accessCode);
            client.emit(SocketEvent.SkinSelected, room.skins);

            const players = this.lobbyService.getPlayersInRoom(room.accessCode);
            server.to(room.accessCode).emit(SocketEvent.PlayerJoined, players);
        } else {
            client.emit(SocketEvent.AdminFailed, ServerMessage.RoomCreationFailed);
        }
    }

    async isRoomJoinable(client: Socket, server: Server, accessCode: string) {
        await client.join(accessCode);
        const joinable = this.lobbyService.isRoomJoinable(accessCode);
        if (joinable) {
            server.in(accessCode).emit(SocketEvent.SkinSelected, this.lobbyService.selectSkin(accessCode, null, null));
        }
        return joinable;
    }

    async joinRoom(client: Socket, data: { accessCode: string; character: Character }, server: Server) {
        const joinable = await this.isRoomJoinable(client, server, data.accessCode);
        if (!joinable.success) return joinable;

        data.character.socketId = client.id;

        if (data.character.isVirtual) {
            
            data.character = this.virtualPlayerLobbyService.createVirtualPlayer(data.character);
            this.lobbyService.selectSkin(data.accessCode, data.character.skin, null);
            data.character.socketId = 'virtual';
        }
        const success = this.lobbyService.addPlayerToRoom(data.accessCode, data.character);
        console.log('joinRoom', success);
        if (success) {
            const players = this.lobbyService.getPlayersInRoom(data.accessCode);
            console.log('joinRoomPlayers', players);
            server.to(data.accessCode).emit(SocketEvent.PlayerJoined, players);
        }
        return null;
    }

    selectSkin(data: { accessCode: string; newSkin: Skin; oldSkin: Skin }, server: Server) {
        const skins = this.lobbyService.selectSkin(data.accessCode, data.newSkin, data.oldSkin);
        if (skins) {
            server.to(data.accessCode).emit(SocketEvent.SkinSelected, skins);
        }
    }

    lockRoom(client: Socket, accessCode: string, server: Server) {
        const playerId = this.lobbyService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.lockRoom(playerId, accessCode);

        if (result.success) {
            server.to(accessCode).emit(SocketEvent.RoomLocked, ServerMessage.RoomLocked);
        }
    }

    unlockRoom(client: Socket, accessCode: string, server: Server) {
        const playerId = this.lobbyService.getPlayerIdBySocketId(client.id);
        const result = this.adminService.unlockRoom(playerId, accessCode);

        if (result.success) {
            server.to(accessCode).emit(SocketEvent.RoomUnlocked, ServerMessage.RoomUnlocked);
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }

    startGame(client: Socket, accessCode: string, server: Server) {
        const playerId = this.lobbyService.getPlayerIdBySocketId(client.id);
        console.log('adminId', playerId);
        const result = this.adminService.startGameAdmin(playerId, accessCode);
        console.log('startGame', result);

        if (result.success) {
            const room = this.lobbyService.getRoom(accessCode);
            room.isStarted = true;

            this.lobbyService.determinePlayersTurn(room);
            this.gameViewManager.initializeGameView(accessCode, room.players);
            const players = this.lobbyService.getPlayersInRoom(accessCode);
            const gameMap = this.gameDataService.getGameMap(accessCode);

            players
            .filter(player => player.isVirtual)
            .forEach(virtualPlayer => {
                try {
                    this.eventEmitter.emit(SocketEvent.AddVirtualPlayer, {
                        playerId: virtualPlayer.id,
                        accessCode,
                        gameData: {
                            playerList: players,
                            gameMap: gameMap,
                        },
                    });
                } catch (error) {
                    console.error(`Failed to add virtual player ${virtualPlayer.id}:`, error);
                }
            });

            server.to(accessCode).emit(SocketEvent.GameStarted, {
                playerList: players,
                gameMap: gameMap,
            });
        } else {
            client.emit(SocketEvent.AdminFailed, result.reason);
        }
    }

    sendRoomMessage(client: Socket, data: { accessCode: string; message: string }, server: Server) {
        const playerData = this.lobbyService.getPlayerRoomAndIdBySocketId(client.id);
        const playerName = playerData?.playerName || 'Unknown';

        server.to(data.accessCode).emit(SocketEvent.RoomMessage, {
            message: data.message,
            sentTime: this.gameDataService.getCurrentTime(),
            userName: playerName,
        });
    }

    handleDisconnectLobby(client: Socket, accessCode: string, server: Server): void {
        const playerData = this.lobbyService.getPlayerRoomAndIdBySocketId(client.id);

        if (playerData) {
            const { playerId, playerName } = playerData;
            const room = this.lobbyService.getRoom(accessCode);

            if (room) {
                let roomDeleted = false;

                if (room.organizerId === playerId) {
                    this.lobbyService.deleteRoom(accessCode);
                    roomDeleted = true;
                } else {
                    this.lobbyService.removePlayerFromRoom(accessCode, playerId);
                }

                if (roomDeleted) {
                    server.to(accessCode).emit(SocketEvent.RoomDestroyed, ServerMessage.AdminLeftMessage);
                    server.in(accessCode).socketsLeave(accessCode);
                } else {
                    server.to(accessCode).emit(SocketEvent.PlayerLeft, {
                        playerId,
                        message: ServerMessage.PlayerLeftMessage,
                        sentTime: this.gameDataService.getCurrentTime(),
                        userName: playerName,
                    });
                }
            }
        }
    }
}
