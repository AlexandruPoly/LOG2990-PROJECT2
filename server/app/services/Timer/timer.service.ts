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
            if (this.getCountDown() >= this.lowerBound) {
                server.emit('countDownUpdate', this.countDown);
                this.countDown--;
            } else {
                this.stopTimer();
            }
        }, second);
    }
}
