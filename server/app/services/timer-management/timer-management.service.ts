import { Injectable } from '@nestjs/common';
import { TimerService } from '@app/services/timer/timer.service';
import { Server } from 'socket.io';

@Injectable()
export class TimerManagementService {
    constructor(private readonly timerService: TimerService) {}

    startTurnTimer(server: Server) {
        this.timerService.startTurnTimer(server);
    }

    stopTurnTimer(server: Server) {
        this.timerService.stopTimer();
    }

    resumeTimer(server: Server) {
        this.timerService.startTimer(server);
    }
}
