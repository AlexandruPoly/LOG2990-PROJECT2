import { Injectable, Logger } from '@nestjs/common';
import {  SubscribeMessage, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import {  PRIVATE_ROOM_ID } from './chat.gateway.constants';
import { ChatEvents } from './chat.gateway.events';


@Injectable()
export class ChatGateway {
    @WebSocketServer() server: Server;
     
    @SubscribeMessage('roomMessage')
    roomMessage(room: string, message: string, username: string) {
        this.server.to(room).emit('roomMessage', {message: message, username: username, sentTime: new Date().toLocaleTimeString()});
    }
}
