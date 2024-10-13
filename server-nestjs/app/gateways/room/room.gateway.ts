import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
  } from '@nestjs/websockets';
  import { Server, Socket } from 'socket.io';
  import { RoomService } from '@app/services/room.service';
  import { Player } from '@app/interfaces/player';

  
  @WebSocketGateway({
    cors: {
      origin: 'http://localhost:4200', 
      credentials: true,            
    },
  })
  export class RoomGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;
  
    constructor(private readonly roomService: RoomService) {}
  
    handleConnection(client: Socket) {
      console.log(`Client connected: ${client.id}`);
    }
  
    handleDisconnect(client: Socket) {
      console.log(`Client disconnected: ${client.id}`);
      const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
      if (playerData) {
        const { accessCode, playerId } = playerData;
        const room = this.roomService.getRoom(accessCode);
  
        if (room) {
          if (room.organizerId === playerId) {
            this.roomService.deleteRoom(accessCode);
            this.server.to(accessCode).emit('actionFailed', {
              message: 'The room has been destroyed because the admin left.',
            });
            this.server.in(accessCode).socketsLeave(accessCode);
            console.log(`Room ${accessCode} destroyed because admin disconnected.`);
          } else {
            this.roomService.removePlayerFromRoom(accessCode, playerId);
            this.server.to(accessCode).emit('playerLeft', { playerId });
            console.log(`Player ${playerId} disconnected from room ${accessCode}.`);
          }
        }
      } else {
        console.log(`No player data found for disconnected client ${client.id}.`);
      }
    }

    @SubscribeMessage('kickPlayer')
    handleKickPlayer(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string; playerId: string },
    ) {
      const room = this.roomService.getRoom(data.accessCode);
      const adminId = this.getPlayerIdBySocketId(client.id);

      if (room && room.organizerId === adminId) {
        const playerToKick = room.players.find((p) => p.id === data.playerId);
        if (playerToKick) {
          this.roomService.removePlayerFromRoom(data.accessCode, data.playerId);
          this.server.to(data.accessCode).emit('playerKicked', { playerId: data.playerId });
          this.server.to(playerToKick.socketId).emit('actionFailed', { message: 'You have been kicked from the room.' });
          console.log(`Player ${data.playerId} was kicked from room ${data.accessCode}.`);
        } else {
          client.emit('actionFailed', { message: 'Player not found in the room.' });
        }
      } else {
        client.emit('actionFailed', { message: 'Only the admin can kick players.' });
      }
    }
  
    @SubscribeMessage('createRoom')
    handleCreateRoom(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { organizerId: string; maxPlayers: number; player: Player },
    ) {
      const room = this.roomService.createRoom(data.organizerId, data.maxPlayers);
  
      const player: Player = {
        ...data.player,
        socketId: client.id,
        isAdmin: true, 
      };
  
      this.roomService.addPlayerToRoom(room.accessCode, player);
  
      client.join(room.accessCode);
      client.emit('roomCreated', { accessCode: room.accessCode });

      const players = this.roomService.getPlayersInRoom(room.accessCode);
  
      this.server.to(room.accessCode).emit('playerJoined', { players });
    }
  
    @SubscribeMessage('joinRoom')
    handleJoinRoom(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string; player: Player },
    ) {
      const player: Player = {
        ...data.player,
        socketId: client.id,
        isAdmin: false, 
      };
      
      const room = this.roomService.getRoom(data.accessCode);
      if(room.isLocked) {
        console.log(`Room ${data.accessCode} is locked.`);
        client.emit('actionFailed', { message: 'Room is locked by admin' });
        return;
      }

      if (room.maxPlayers <= room.players.length) {
        room.isLocked = true;
        this.server.to(data.accessCode).emit('roomLocked', {
          message: 'Room is full and has been locked automatically.',
        });
        client.emit('actionFailed', { message: 'Room is full' });
        return;
      }

      const success = this.roomService.addPlayerToRoom(data.accessCode, player);

      if (success) {
        client.join(data.accessCode);
    
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        this.server.to(data.accessCode).emit('playerJoined', { players });

        if (room.maxPlayers === room.players.length) {
          room.isLocked = true;
          this.server.to(data.accessCode).emit('roomLocked', {
            message: 'Room is full and has been locked automatically.',
          });
        }

      } else {
        console.log(`Failed to join room ${data.accessCode}.`);
        client.emit('actionFailed', { message: 'Failed to join the room. It may be full or locked' });
      }
    }
  
    @SubscribeMessage('lockRoom')
    handleLockRoom(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string },
    ) {
      const room = this.roomService.getRoom(data.accessCode);
      const playerId = this.getPlayerIdBySocketId(client.id);
  
      if (room && room.organizerId === playerId) {
        room.isLocked = true;
        this.server.to(data.accessCode).emit('roomLocked', {
          message: 'The room has been locked by the admin.',
        });
      } else {
        client.emit('actionFailed', { message: 'Only the admin can lock the room.' });
      }
    }

    @SubscribeMessage('unlockRoom')
    handleUnlockRoom(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string },
    ) {
      const room = this.roomService.getRoom(data.accessCode);
      const playerId = this.getPlayerIdBySocketId(client.id);

      if (room && room.organizerId === playerId) {
        if (room.players.length < room.maxPlayers) {
          room.isLocked = false;
          this.server.to(data.accessCode).emit('roomUnlocked', {
            message: 'The room has been unlocked by the admin.',
          });
        } else {
          client.emit('actionFailed', { message: 'Room is full. Cannot unlock.' });
        }
      } else {
        client.emit('actionFailed', { message: 'Only the admin can unlock the room.' });
      }
    }
      
    @SubscribeMessage('startGame')
    handleStartGame(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string },
    ) {
      const room = this.roomService.getRoom(data.accessCode);
      const playerId = this.getPlayerIdBySocketId(client.id);

      if (room && room.organizerId === playerId) {
        if (room.isLocked) {
          room.isStarted = true;
          this.server.to(data.accessCode).emit('gameStarted', {
            message: 'The game has started.',
          });
        } else {
          client.emit('actionFailed', { message: 'You can only start the game when the room is locked.' });
        }
      } else {
        client.emit('actionFailed', { message: 'Only the admin can start the game.' });
      }
    }
  
    private getPlayerIdBySocketId(socketId: string): string | null {
      const playerData = this.roomService.getPlayerRoomAndIdBySocketId(socketId);
      return playerData ? playerData.playerId : null;
    }
  }
  