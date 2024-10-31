import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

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
                console.log('countDownUpdate', this.countDown);
                this.countDown--;
            } else {
                this.stopTimer();
                console.log('Timer expired');
                server.emit(SocketEvent.timerExpired);
            }
        }, second);
    }

    resetTimer() {
        this.stopTimer();
        this.countDown = 0;
    }

    startTurnTimer(server: Server) {
        const turnDuration = 10;

        console.log('Timer started');
        this.countDown = turnDuration;
        this.startTimer(server);
    }
}
