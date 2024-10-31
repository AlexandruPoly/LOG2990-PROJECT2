import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

import { TimeService } from '@app/services/time/time.service';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class ChatLogManagementService {
    constructor(private readonly timeService: TimeService) {}

    sendRoomMessage(client: Socket, data: { accessCode: string; message: string; userName: string }, server: Server) {
        server.to(data.accessCode).emit(SocketEvent.RoomMessage, {
            message: data.message,
            sentTime: this.timeService.getCurrentTime(),
            userName: data.userName,
        });
    }
}
