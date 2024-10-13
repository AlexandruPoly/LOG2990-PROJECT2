import { Injectable, Logger } from '@nestjs/common';
import {  SubscribeMessage, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import {  PRIVATE_ROOM_ID } from './chat.gateway.constants';
import { ChatEvents } from './chat.gateway.events';


@Injectable()
export class ChatGateway {
    @WebSocketServer() server: Server;

    private readonly room = PRIVATE_ROOM_ID;

    constructor(private readonly logger: Logger) {}

   
  


    @SubscribeMessage(ChatEvents.RoomMessage)
    roomMessage(socket: Socket, message: string, username: string) {
        if (socket.rooms.has(this.room)) {
            this.server.to(this.room).emit(ChatEvents.RoomMessage, {message: message, username: username, sentTime: new Date().toLocaleTimeString()});
        }
    }
}
