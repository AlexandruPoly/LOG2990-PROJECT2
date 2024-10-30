import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class TimerService {
    private countDown : number;
    private interval;

    setCountDown(countDown : number) {
        this.countDown = countDown;
    };
    
    getCountDown() {
        return this.countDown;
    };

    stopTimer() {
        clearInterval(this.interval);
    }

    startTimer(server: Server) {
        if (this.interval) clearInterval(this.interval);

        this.interval = setInterval(() => {
            if (this.getCountDown() >= 0) {
                server.emit('countDownUpdate', this.countDown);
                this.countDown--;
                console.log(this.countDown);
            } else {
                this.stopTimer();
            }
        }, 1000);
    }
}
