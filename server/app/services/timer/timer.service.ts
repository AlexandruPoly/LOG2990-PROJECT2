import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
const TURN_DURATION = 10;

@Injectable()
export class TimerService {
    private countDown: number;
    private interval;
    private lowerBound: number = 0;

    setCountDown(countDown: number) {
        this.countDown = countDown;
    }

    getCountDown() {
        return this.countDown;
    }

    stopTimer() {
        clearInterval(this.interval);
    }

    startTimer(server: Server) {
        const second = 1000;

        if (this.interval) clearInterval(this.interval);

        this.interval = setInterval(() => {
            if (this.countDown >= this.lowerBound) {
                server.emit(SocketEvent.countDownUpdate, this.countDown);
                this.countDown--;
            } else {
                this.stopTimer();
                server.emit(SocketEvent.timerExpired);
            }
        }, second);
    }

    resetTimer() {
        this.stopTimer();
        this.countDown = 0;
    }

    startTurnTimer(server: Server) {
        this.countDown = TURN_DURATION;
        this.startTimer(server);
    }
}
