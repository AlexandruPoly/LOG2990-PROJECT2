import { Injectable } from '@nestjs/common';
import { TimerService } from '@app/services/timer/timer.service';
import { Server } from 'socket.io';

@Injectable()
export class TimerManagementService {
    constructor(private readonly timerService: TimerService) {}

    startTurnTimer(accessCode: string, server: Server) {
        this.timerService.startTurnTimer(accessCode, server);
    }

    stopTurnTimer(accessCode: string) {
        this.timerService.stopTimer(accessCode);
    }

    resumeTimer(accessCode: string, server: Server) {
        this.timerService.startTimer(accessCode, server);
    }

    initializeTimer(accessCode: string) {
        this.timerService.initializeTimer(accessCode);
    }

    clearTimer(accessCode: string) {
        this.timerService.clearTimer(accessCode);
    }
}
