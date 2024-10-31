import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RoomService } from '../room/room.service';
import { TimerService } from '../timer/timer.service';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class TurnManagementService {
    private currentPlayerIndex : number = 0;
    private isFirstRound : boolean = true;
    
    constructor(
        private roomService: RoomService,
        private timerService: TimerService,
    ) {}

    handleStartTurn(client: Socket, server: Server, accessCode: string) {
        const players = this.roomService.getPlayersInRoom(accessCode);

        console.log('currentPlayerIndex', this.currentPlayerIndex);

        if(this.isFirstRound) {
            this.isFirstRound = false;
        } else {
            if (this.currentPlayerIndex >= players.length - 1) 
                this.currentPlayerIndex = 0;
            else 
                this.currentPlayerIndex++;
        }

        const activePlayerId = players[this.currentPlayerIndex].id;

        console.log('new currentPlayerIndex', this.currentPlayerIndex);
        console.log('activePlayerId', activePlayerId);

        server.to(accessCode).emit(SocketEvent.turnChange, activePlayerId);
        this.timerService.startTurnTimer(server);
    }
}
