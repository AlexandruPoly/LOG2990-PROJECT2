import { LOWER_BOUND, SECOND_IN_MS, TIME_BETWEEN_TURNS, TURN_DURATION, COMBAT_TURN_DURATION } from '@app/const/const-values';
import { Timer } from '@app/interfaces/timer';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { TimerService } from './timer.service';

jest.useFakeTimers();

describe('TimerService', () => {
    let service: TimerService;
    let mockServer: Server;
    let mockTimer: Timer;
    let mockCallback;
    const testAccessCode = 'test-access-code';
    

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [TimerService],
        }).compile();

        service = module.get<TimerService>(TimerService);
        mockServer = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as unknown as Server;
        mockCallback = jest.fn();

        mockTimer = {
            countDown: 10,
            interval: null,
            timeStamp: null,
        };
    });

    afterEach(() => {
        jest.clearAllTimers();
    });

    it('should not call stopTimer or callback when countDown is greater than LOWER_BOUND', () => {
        mockTimer.countDown = LOWER_BOUND + 1;
        jest.spyOn(service, 'stopTimer');
        // const callback = jest.fn();
        service.checkTimerEndAndCallBack(mockTimer, mockCallback);

        expect(service.stopTimer).not.toHaveBeenCalled();
        expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should call stopTimer and callback when countDown is equal to LOWER_BOUND', () => {
        mockTimer.countDown = LOWER_BOUND;
        jest.spyOn(service, 'stopTimer');
        // const callback = jest.fn();

        service.checkTimerEndAndCallBack(mockTimer, mockCallback);

        expect(service.stopTimer).toHaveBeenCalledWith(mockTimer);
        expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    describe('getTimer', () => {
        it('should return the timer associated with the given accessCode', () => {
            service.storeTimer(testAccessCode, mockTimer);

            const timer = service.getTimer(testAccessCode);

            expect(timer).toBe(mockTimer);
        });

        it('should return undefined if no timer is associated with the given accessCode', () => {
            const timer = service.getTimer('invalid-access-code');

            expect(timer).toBeUndefined();
        });
    });

    describe('setCountDown', () => {
        it('should set the countDown of the timer', () => {
            const newCountDown = 20;
            service.setCountDown(mockTimer, newCountDown);

            expect(mockTimer.countDown).toBe(newCountDown);
        });
    });

    describe('startTimer', () => {
        it('should start a countdown and emit events', () => {
            const FINAL_COUNTDOWN = mockTimer.countDown - 1;
            const INITIAL_COUNTDOWN = mockTimer.countDown;
            service.storeTimer(testAccessCode, mockTimer);
            service.startTimer(testAccessCode, mockServer, mockTimer, () => jest.fn());

            expect(mockServer.to).toHaveBeenCalledWith(testAccessCode);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, INITIAL_COUNTDOWN);

            jest.advanceTimersByTime(SECOND_IN_MS);

            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, FINAL_COUNTDOWN);
        });

        it('should clear existing interval if it exists before starting a new one', () => {
            const FINAL_COUNTDOWN = mockTimer.countDown - 1;
            const existingInterval = setInterval(() => jest.fn(), SECOND_IN_MS);
            mockTimer.interval = existingInterval;

            jest.spyOn(global, 'clearInterval');

            service.startTimer(testAccessCode, mockServer, mockTimer, () => jest.fn());

            expect(clearInterval).toHaveBeenCalledWith(existingInterval);

            jest.advanceTimersByTime(SECOND_IN_MS);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, FINAL_COUNTDOWN);
        });

        it('should call callback function and stop timer when countdown reaches LOWER_BOUND', () => {
            mockTimer.countDown = LOWER_BOUND + 1;
            service.storeTimer(testAccessCode, mockTimer);
            
            service.startTimer(testAccessCode, mockServer, mockTimer, mockCallback);
            jest.advanceTimersByTime(SECOND_IN_MS * 2);

            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, LOWER_BOUND);
            expect(mockCallback).toHaveBeenCalledTimes(1);
            expect(mockTimer.interval).toBeNull();
        });
    });

    describe('resumeTimer', () => {
        it('should resume the timer from the stored time stamp', () => {
            // const callback = jest.fn();
            mockTimer.timeStamp = 5;
            service.storeTimer(testAccessCode, mockTimer);
            jest.spyOn(service, 'startTimer');
            
            service.resumeTimer(testAccessCode, mockServer, mockTimer, mockCallback);

            jest.advanceTimersByTime(SECOND_IN_MS);
            expect(mockTimer.countDown).toBe(mockTimer.timeStamp - 1);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, mockCallback);
        });
    });

    describe('initializeTimer', () => {
        const testCountDown = TURN_DURATION;
        const testExpirationEvent = SocketEvent.TimerExpired;

        it('should initialize an existing timer with the given countdown and expiration event', () => {
            const existingTimer: Timer = { countDown: 0, interval: null, timeStamp: null };
            service.storeTimer(testAccessCode, existingTimer);

            const result = service.initializeTimer(testAccessCode, testCountDown);

            expect(result).toBe(existingTimer);
            expect(result.countDown).toBe(testCountDown);
        });

        it('should return undefined if the timer does not exist', () => {
            const result = service.initializeTimer('non-existent-access-code', testCountDown);

            expect(result).toBeUndefined();
        });
    });

    describe('pauseTimer', () => {
        it('should store the current countdown in timeStamp and stop the interval', () => {
            mockTimer.countDown = TURN_DURATION;
            mockTimer.interval = setInterval(() => jest.fn(), SECOND_IN_MS);
            service.storeTimer(testAccessCode, mockTimer);

            service.pauseTimer(mockTimer);

            expect(mockTimer.timeStamp).toBe(mockTimer.countDown);
            expect(mockTimer.interval).toBeNull();
        });

        it('should do nothing if the timer does not exist', () => {
            const nonExistentTimer: Timer = { countDown: 0, interval: null, timeStamp: null };

            service.pauseTimer(nonExistentTimer);

            expect(nonExistentTimer.timeStamp).toBeNull();
        });
    });
    it('should delete the timer', () => {  
        service.storeTimer(testAccessCode, mockTimer);
        service.deleteTimer(testAccessCode);

        expect(service.getTimer(testAccessCode)).toBeUndefined();
    });
});
