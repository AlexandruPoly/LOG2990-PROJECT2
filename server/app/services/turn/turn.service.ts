// import { Injectable } from '@nestjs/common';
// import { Server } from 'socket.io';
// import { RoomService } from '../room/room.service';
// import { TimerService } from '../timer/timer.service';

// @Injectable()
// export class TurnService {
//     private currentPlayerIndex : number = 0;
    

//     constructor(
//         private server: Server,
//         private roomService: RoomService,
//         private timerService: TimerService,
//     ) {}

//     handleEndTurn(Server server) {
//         const players = this.roomService.getPlayersInRoom(data.accessCode);

//         if (data.currentPlayerIndex >= players.length - 1) {
//             data.currentPlayerIndex = 0;
//         } else {
//             data.currentPlayerIndex++;
//         }

//         console.log('new currentPlayerIndex', data.currentPlayerIndex);
//         this.server.to(data.accessCode).emit(SocketEvent.turnChange, data.currentPlayerIndex);
//         this.timerService.startTurnTimer(this.server);
//     }
    
//     @SubscribeMessage(SocketEvent.startTimer)
//     handleStartTimer() {
//         this.timerService.startTurnTimer(this.server);
//     }
// }
