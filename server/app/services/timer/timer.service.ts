import { LOWER_BOUND, TURN_DURATION, SECOND_IN_MS, TIME_BETWEEN_TURNS } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { Timer } from '@app/interfaces/timer';

@Injectable()
export class TimerService {
    private timers: Map<string, Timer> = new Map();

    storeTimer(accessCode: string, timer: Timer) {
        this.timers.set(accessCode, timer);
    }

    initializeTimer(accessCode: string, countDown : number, expirationEvent : string): Timer{
        const timer = this.timers.get(accessCode);

        if (!timer) return;

        timer.countDown = countDown;
        timer.expirationEvent = expirationEvent;
        
        return timer;
    }

    stopTimer(accessCode: string) {
        const timer = this.timers.get(accessCode);
        if (timer && timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }
    }

    startTimer(accessCode: string, server: Server, timer: Timer) {
        server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);

        timer.countDown--;

        if(timer.interval) clearInterval(timer.interval);

        timer.interval = setInterval(() => {
            server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);
            if (timer.countDown === LOWER_BOUND) {
                this.stopTimer(accessCode);
                server.to(accessCode).emit(timer.expirationEvent);
            }
            timer.countDown--;
        }, SECOND_IN_MS);
    }

    startBreakTimer(accessCode: string, server: Server) {
        const timer = this.initializeTimer(accessCode, TIME_BETWEEN_TURNS, SocketEvent.BreakTimerExpired);
        
        this.startTimer(accessCode, server, timer);
    }

    startTurnTimer(accessCode: string, server: Server) {
        const timer = this.initializeTimer(accessCode, TURN_DURATION, SocketEvent.TimerExpired);

        this.startTimer(accessCode, server, timer);
    }

    resumeTimer(accessCode: string, server: Server) {
        const timer = this.timers.get(accessCode);
        if (timer) 
            this.startTimer(accessCode, server, timer);
    }

    clearTimer(accessCode: string) {
        this.stopTimer(accessCode);
        this.timers.delete(accessCode);
    }
}
