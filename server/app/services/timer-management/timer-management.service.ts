import { Injectable } from '@nestjs/common';
import { TimerService } from '@app/services/timer/timer.service';
import { Server } from 'socket.io';
const TIME_DURATION = 10;

@Injectable()
export class TimerManagementService {
    constructor(private readonly timerService: TimerService) {}

    startTimer(server: Server) {
        const turnDuration = TIME_DURATION;
        this.timerService.setCountDown(turnDuration);
        this.timerService.startTimer(server);
    }
}
