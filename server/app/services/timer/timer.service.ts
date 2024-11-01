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

    startTimer(server: Server,  socketEvent: string) {
        const second = 1000;

        if (this.interval) clearInterval(this.interval);
        
        this.interval = setInterval(() => {
            server.emit(SocketEvent.CountDownUpdate, this.countDown);
            
            if(this.countDown == LOWER_BOUND){
                this.stopTimer();
                server.emit(socketEvent);
            }

            this.countDown--;
        }, second);
    }

    setAndStartTimer(server: Server, countDown: number, socketEvent: string) {
        this.countDown = countDown;
        server.emit(SocketEvent.CountDownUpdate, this.countDown);
        this.countDown--; // décrémentation du décompte pour compenser le délai d'attente avant le premier appel à setInterval (ne pas effacer ce commentaire svp)
        this.startTimer(server, socketEvent);
    }
}
