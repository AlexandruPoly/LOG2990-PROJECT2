import { LOWER_BOUND, TURN_DURATION, SECOND_IN_MS, TIME_BETWEEN_TURNS } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { Timer } from '@app/interfaces/timer';

@Injectable()
export class TimerService {
    private timers: Map<string, Timer> = new Map();

    initializeTimer(accessCode: string, timer: Timer) {
        this.timers.set(accessCode, timer);
    }

    setCountDown(accessCode: string, countDown: number) {
        const timer = this.timers.get(accessCode);
        if (timer) {
            timer.countDown = countDown;
        }
    }

    getCountDown(accessCode: string): number | undefined {
        return this.timers.get(accessCode)?.countDown;
    }

    stopTimer(accessCode: string) {
        const timer = this.timers.get(accessCode);
        if (timer && timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }
    }

    startTimer(accessCode: string, server: Server, countDown: number, socketEvent: string) {
        const timer = this.timers.get(accessCode);
        if (!timer) return;

        timer.countDown = countDown;

        // TODO : voir si cette ligne est vraiment nécessaire
        if (timer.interval) clearInterval(timer.interval);

        // Lignes nécessaires pour compenser le délai d'attente avant le premier appel à setInterval
        server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);
        timer.countDown--;

        timer.interval = setInterval(() => {
            server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);
            if (timer.countDown === LOWER_BOUND) {
                this.stopTimer(accessCode);
                server.to(accessCode).emit(socketEvent);
            }
            timer.countDown--;
        }, SECOND_IN_MS);
    }

    startBreakTimer(accessCode: string, server: Server) {
        this.startTimer(accessCode, server, TIME_BETWEEN_TURNS, SocketEvent.BreakTimerExpired);
    }

    startTurnTimer(accessCode: string, server: Server) {
        this.startTimer(accessCode, server, TURN_DURATION, SocketEvent.TimerExpired);
    }

    resumeTimer(accessCode: string, server: Server) {
        const timer = this.timers.get(accessCode);
        if (timer) {
            this.startTimer(accessCode, server, timer.countDown, SocketEvent.TimerExpired);
        }
    }

    clearTimer(accessCode: string) {
        this.stopTimer(accessCode);
        this.timers.delete(accessCode);
    }
}
