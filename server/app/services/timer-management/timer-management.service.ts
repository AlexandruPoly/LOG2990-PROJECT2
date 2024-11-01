import { Injectable } from '@nestjs/common';
import { TimerService } from '@app/services/timer/timer.service';
import { Server } from 'socket.io';
import { TIME_BETWEEN_TURNS, TURN_DURATION } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable()
export class TimerManagementService {
    constructor(private readonly timerService: TimerService) {}

    startTurnTimer(server: Server) {
        this.timerService.setAndStartTimer(server, TURN_DURATION, SocketEvent.TimerExpired);
    }

    startBreakTimer(server: Server) 
    {
        this.timerService.setAndStartTimer(server, TIME_BETWEEN_TURNS, SocketEvent.BreakTimerExpired);
    }

    stopTurnTimer(server: Server) {
        this.timerService.stopTimer();
    }

    resumeTimer(server: Server) {
        this.timerService.startTimer(server, SocketEvent.TimerExpired);
    }
}
