import { LOWER_BOUND, SECOND_IN_MS, TIME_BETWEEN_TURNS, TURN_DURATION } from '@app/const/const-values';
import { Timer } from '@app/interfaces/timer';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class TimerService {
    private timers: Map<string, Timer> = new Map();

    storeTimer(accessCode: string, timer: Timer) {
        this.timers.set(accessCode, timer);
    }

    initializeTimer(accessCode: string, countDown: number, expirationEvent: string): Timer {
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

    startTimer(accessCode: string, server: Server, timer: Timer, updatedSockets: string[]) {
        // code nécessaire pour compenser la seconde de délai de setInterval (même si peut sembler répétitif)
        const destination = updatedSockets ? updatedSockets : accessCode;

        server.to(destination).emit(SocketEvent.CountDownUpdate, timer.countDown);
        timer.countDown--;

        if (timer.interval) clearInterval(timer.interval);

        timer.interval = setInterval(() => {
            server.to(destination).emit(SocketEvent.CountDownUpdate, timer.countDown);

            if (timer.countDown === LOWER_BOUND) {
                this.stopTimer(accessCode);
                server.to(accessCode).emit(timer.expirationEvent);
            }
            timer.countDown--;
        }, SECOND_IN_MS);
    }

    startBreakTimer(accessCode: string, server: Server) {
        const timer = this.initializeTimer(accessCode, TIME_BETWEEN_TURNS, SocketEvent.BreakTimerExpired);

        this.startTimer(accessCode, server, timer, null);
    }

    startTurnTimer(accessCode: string, server: Server) {
        const timer = this.initializeTimer(accessCode, TURN_DURATION, SocketEvent.TimerExpired);
        this.startTimer(accessCode, server, timer, null);
    }

    startCombatTimer(accessCode: string, server: Server, turnDuration: number, updatedSocket: string[]) {
        const timer = this.initializeTimer(accessCode, turnDuration, SocketEvent.CombatTimerExpired);

        this.startTimer(accessCode, server, timer, updatedSocket);
    }
    startEndGameTimer(accessCode: string, server: Server, turnDuration: number) {
        const timer = this.initializeTimer(accessCode, turnDuration, SocketEvent.EndGameTimerExpired);

        this.startTimer(accessCode, server, timer, null);
    }

    pauseTurnTimer(accessCode: string) {
        const timer = this.timers.get(accessCode);

        if (timer && timer.interval) {
            timer.timeStamp = timer.countDown;
            clearInterval(timer.interval);
            timer.interval = null;
        }
    }

    resumeTimer(accessCode: string, server: Server) {
        const timer = this.timers.get(accessCode);
        timer.countDown = timer.timeStamp;
        timer.expirationEvent = SocketEvent.TimerExpired;
        if (timer) this.startTimer(accessCode, server, timer, null);
    }

    clearTimer(accessCode: string) {
        this.stopTimer(accessCode);
        this.timers.delete(accessCode);
    }
}
