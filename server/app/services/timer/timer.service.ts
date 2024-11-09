import { LOWER_BOUND, SECOND_IN_MS } from '@app/const/const-values';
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

    initializeTimer(accessCode: string, countDown: number): Timer {
        const timer = this.timers.get(accessCode);

        if (!timer) return;

        timer.countDown = countDown;

        return timer;
    }

    getTimer(accessCode: string): Timer {
        return this.timers.get(accessCode);
    }

    setCountDown(timer: Timer, countDown: number) {
        timer.countDown = countDown;
    }

    stopTimer(timer: Timer) {
        if (timer && timer.interval) {
            clearInterval(timer.interval);
            timer.interval = null;
        }
    }

    startTimer(destination: string | string[], server: Server, timer: Timer, callback: () => void) {
        let timerCountDown = timer.countDown;
        server.to(destination).emit(SocketEvent.CountDownUpdate, timerCountDown);
        timerCountDown--;

        if (timer.interval) clearInterval(timer.interval);

        timer.interval = setInterval(() => {
            server.to(destination).emit(SocketEvent.CountDownUpdate, timerCountDown);
            timerCountDown--;
            if (timerCountDown < LOWER_BOUND) {
                this.stopTimer(timer);
                callback();
            }
        }, SECOND_IN_MS);
    }

    pauseTimer(timer: Timer) {
        if (timer && timer.interval) {
            console.log('timer rimeStamp', timer.countDown);
            timer.timeStamp = timer.countDown;
            clearInterval(timer.interval);
            timer.interval = null;
        }
    }

    resumeTimer(destination: string | string[], server: Server, timer: Timer, callback: () => void) {
        timer.countDown = timer.timeStamp;
        this.startTimer(destination, server, timer, callback);
    }
}
