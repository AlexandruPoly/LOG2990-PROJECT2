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
  import { Player } from '@app/interfaces/player'; // Import the PlayerData interface
  import { Character } from '@app/interfaces/character'; // Import the Character interface
  
  @WebSocketGateway({
    cors: {
      origin: 'http://localhost:4200', // Allow requests from this origin
      credentials: true,               // Allow credentials (cookies, authorization headers, etc.)
    },
  })
  export class RoomGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;
  
    constructor(private readonly roomService: RoomService) {}
  
    handleConnection(client: Socket) {
      console.log(`Client connected: ${client.id}`);
      // Handle new client connection if needed
    }
  
    handleDisconnect(client: Socket) {
      console.log(`Client disconnected: ${client.id}`);
      const playerData = this.roomService.getPlayerRoomAndIdBySocketId(client.id);
      if (playerData) {
        const { accessCode, playerId } = playerData;
        const room = this.roomService.getRoom(accessCode);
  
        if (room) {
          if (room.organizerId === playerId) {
            // Admin disconnected, destroy the room and notify players
            this.roomService.deleteRoom(accessCode);
            this.server.to(accessCode).emit('roomDestroyed', {
              message: 'The room has been destroyed because the admin left.',
            });
            // Disconnect all clients in the room
            this.server.in(accessCode).socketsLeave(accessCode);
            // Log that the room was destroyed
            console.log(`Room ${accessCode} destroyed because admin disconnected.`);
          } else {
            // Remove player and notify others
            this.roomService.removePlayerFromRoom(accessCode, playerId);
            this.server.to(accessCode).emit('playerLeft', { playerId });
            console.log(`Player ${playerId} disconnected from room ${accessCode}.`);
          }
        }
      } else {
        // No player data found for the socket ID
        console.log(`No player data found for disconnected client ${client.id}.`);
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
        isAdmin: true, // Mark as admin
      };
  
      this.roomService.addPlayerToRoom(room.accessCode, player);
  
      client.join(room.accessCode);
      client.emit('roomCreated', { accessCode: room.accessCode });

      const players = this.roomService.getPlayersInRoom(room.accessCode);
  
      // Notify clients about the new player (admin)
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
        isAdmin: false, // Mark as regular player
      };

      const success = this.roomService.addPlayerToRoom(data.accessCode, player);
      if (success) {
        client.join(data.accessCode);
    
        // Get the updated list of players in the room
        const players = this.roomService.getPlayersInRoom(data.accessCode);
        console.log('Emitting playerJoined with players:', players);
        // Notify all clients in the room about the updated list of players
        this.server.to(data.accessCode).emit('playerJoined', { players });
      } else {
        client.emit('joinFailed', { message: 'Failed to join the room.' });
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
  
    @SubscribeMessage('startGame')
    handleStartGame(
      @ConnectedSocket() client: Socket,
      @MessageBody() data: { accessCode: string },
    ) {
      const room = this.roomService.getRoom(data.accessCode);
      const playerId = this.getPlayerIdBySocketId(client.id);
  
      if (room && room.organizerId === playerId) {
        room.isStarted = true;
        this.server.to(data.accessCode).emit('gameStarted', {
          message: 'The game has started.',
        });
      } else {
        client.emit('actionFailed', { message: 'Only the admin can start the game.' });
      }
    }
  
    private getPlayerIdBySocketId(socketId: string): string | null {
      const playerData = this.roomService.getPlayerRoomAndIdBySocketId(socketId);
      return playerData ? playerData.playerId : null;
    }
  }
  