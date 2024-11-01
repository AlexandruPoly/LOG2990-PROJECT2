import { LOWER_BOUND, TURN_DURATION, SECOND_IN_MS } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class TimerService {
    private timers: Map<string, { countDown: number; interval: NodeJS.Timeout | null }> = new Map();

    initializeTimer(accessCode: string) {
        this.timers.set(accessCode, { countDown: TURN_DURATION, interval: null });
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

    startTimer(accessCode: string, server: Server) {
        const timer = this.timers.get(accessCode);
        if (!timer) return;

        if (timer.interval) clearInterval(timer.interval);

        timer.interval = setInterval(() => {
            server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);
            if (timer.countDown === LOWER_BOUND) {
                this.stopTimer(accessCode);
                server.to(accessCode).emit(SocketEvent.TimerExpired);
            }
            timer.countDown--;
        }, SECOND_IN_MS);
    }

    startTurnTimer(accessCode: string, server: Server) {
        const timer = this.timers.get(accessCode);
        if (!timer) return;

        timer.countDown = TURN_DURATION;
        server.to(accessCode).emit(SocketEvent.CountDownUpdate, timer.countDown);
        timer.countDown--;
        this.startTimer(accessCode, server);
    }

    clearTimer(accessCode: string) {
        this.stopTimer(accessCode);
        this.timers.delete(accessCode);
    }
}
