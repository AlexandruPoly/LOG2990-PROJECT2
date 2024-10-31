import { LOWER_BOUND, TURN_DURATION } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class TimerService {
    private countDown: number;
    private interval;
    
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
            server.emit(SocketEvent.CountDownUpdate, this.countDown);
            
            if(this.countDown == LOWER_BOUND){
                this.stopTimer();
                server.emit(SocketEvent.TimerExpired);
            }

            this.countDown--;
        }, second);
    }

    startTurnTimer(server: Server) {
        this.countDown = TURN_DURATION;
        server.emit(SocketEvent.CountDownUpdate, this.countDown);
        this.countDown--;
        this.startTimer(server);
    }
}
