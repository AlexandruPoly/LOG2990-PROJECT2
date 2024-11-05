import { LOWER_BOUND, SECOND_IN_MS, TIME_BETWEEN_TURNS, TURN_DURATION , END_GAME_DURATION, COMBAT_TURN_DURATION} from '@app/const/const-values';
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
    const testAccessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [TimerService],
        }).compile();

        service = module.get<TimerService>(TimerService);
        mockServer = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as unknown as Server;

        mockTimer = {
            countDown: 10,
            expirationEvent: SocketEvent.TimerExpired,
            interval: null,
            timeStamp: null,
        };
    });

    afterEach(() => {
        jest.clearAllTimers();
    });

    describe('startTimer', () => {
        it('should start a countdown and emit events', () => {
            const FINAL_COUNTDOWN = mockTimer.countDown - 1;
            const INITIAL_COUNTDOWN = mockTimer.countDown;
            service.storeTimer(testAccessCode, mockTimer);
            service.startTimer(testAccessCode, mockServer, mockTimer, [testAccessCode]);

            expect(mockServer.to).toHaveBeenCalledWith([testAccessCode]);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, INITIAL_COUNTDOWN);

            jest.advanceTimersByTime(SECOND_IN_MS);

            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, FINAL_COUNTDOWN);
        });

        it('should clear existing interval if it exists before starting a new one', () => {
            const FINAL_COUNTDOWN = mockTimer.countDown - 1;
            const existingInterval = setInterval(() => jest.fn(), SECOND_IN_MS);
            mockTimer.interval = existingInterval;

            jest.spyOn(global, 'clearInterval');

            service.startTimer(testAccessCode, mockServer, mockTimer, [testAccessCode]);

            expect(clearInterval).toHaveBeenCalledWith(existingInterval);

            jest.advanceTimersByTime(SECOND_IN_MS);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, FINAL_COUNTDOWN);
        });

        it('should emit expiration event and stop timer when countdown reaches LOWER_BOUND', () => {
            mockTimer.countDown = LOWER_BOUND + 1;
            service.storeTimer(testAccessCode, mockTimer);

            service.startTimer(testAccessCode, mockServer, mockTimer, [testAccessCode]);
            jest.advanceTimersByTime(SECOND_IN_MS * 2);

            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.CountDownUpdate, LOWER_BOUND);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.TimerExpired);
            expect(mockTimer.interval).toBeNull();
        });
    });

    describe('resumeTimer', () => {
        it('should resume the timer from the stored timeStamp', () => {
            mockTimer.timeStamp = 5;
            service.storeTimer(testAccessCode, mockTimer);
            jest.spyOn(service, 'startTimer');

            service.resumeTimer(testAccessCode, mockServer);

            expect(mockTimer.countDown).toBe(mockTimer.timeStamp - 1);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, null);
        });

        it('should do nothing if timer does not exist', () => {
            const result = service.resumeTimer('invalid-code', mockServer);

            expect(result).toBeUndefined();
        });
    });

    describe('clearTimer', () => {
        it('should stop and delete the timer for the given access code', () => {
            service.storeTimer(testAccessCode, mockTimer);
            jest.spyOn(service, 'stopTimer');

            service.clearTimer(testAccessCode);

            expect(service.stopTimer).toHaveBeenCalledWith(testAccessCode);
            expect(service['timers'].has(testAccessCode)).toBe(false);
        });
    });

    describe('initializeTimer', () => {
        const testCountDown = TURN_DURATION;
        const testExpirationEvent = SocketEvent.TimerExpired;

        it('should initialize an existing timer with the given countdown and expiration event', () => {
            const existingTimer: Timer = { countDown: 0, expirationEvent: '', interval: null, timeStamp: null };
            service.storeTimer(testAccessCode, existingTimer);

            const result = service.initializeTimer(testAccessCode, testCountDown, testExpirationEvent);

            expect(result).toBe(existingTimer);
            expect(result.countDown).toBe(testCountDown);
            expect(result.expirationEvent).toBe(testExpirationEvent);
        });

        it('should return undefined if the timer does not exist', () => {
            const result = service.initializeTimer('non-existent-access-code', testCountDown, testExpirationEvent);

            expect(result).toBeUndefined();
        });
    });

    describe('startBreakTimer', () => {
        it('should initialize and start a break timer with TIME_BETWEEN_TURNS countdown', () => {
            jest.spyOn(service, 'initializeTimer').mockReturnValue(mockTimer);
            jest.spyOn(service, 'startTimer');

            service.startBreakTimer(testAccessCode, mockServer);

            expect(service.initializeTimer).toHaveBeenCalledWith(testAccessCode, TIME_BETWEEN_TURNS, SocketEvent.BreakTimerExpired);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, null);
        });
    });

    describe('startTurnTimer', () => {
        it('should initialize and start a turn timer with TURN_DURATION countdown', () => {
            jest.spyOn(service, 'initializeTimer').mockReturnValue(mockTimer);
            jest.spyOn(service, 'startTimer');

            service.startTurnTimer(testAccessCode, mockServer);

            expect(service.initializeTimer).toHaveBeenCalledWith(testAccessCode, TURN_DURATION, SocketEvent.TimerExpired);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, null);
        });
    });

    describe('startCombatTimer', () => {
        it('should initialize and start a combat timer with custom duration', () => {
            const customTurnDuration = COMBAT_TURN_DURATION;
            const updatedSockets = ['socket1', 'socket2'];
            jest.spyOn(service, 'initializeTimer').mockReturnValue(mockTimer);
            jest.spyOn(service, 'startTimer');

            service.startCombatTimer(testAccessCode, mockServer, customTurnDuration, updatedSockets);

            expect(service.initializeTimer).toHaveBeenCalledWith(testAccessCode, customTurnDuration, SocketEvent.CombatTimerExpired);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, updatedSockets);
        });
    });
    describe('pauseTurnTimer', () => {
        it('should store the current countdown in timeStamp and stop the interval', () => {
            mockTimer.countDown = TURN_DURATION;
            mockTimer.interval = setInterval(() => jest.fn(), SECOND_IN_MS);
            service.storeTimer(testAccessCode, mockTimer);

            service.pauseTurnTimer(testAccessCode);

            expect(mockTimer.timeStamp).toBe(mockTimer.countDown);
            expect(mockTimer.interval).toBeNull();
        });

        it('should do nothing if no timer or interval is found', () => {
            const invalidAccessCode = 'invalid-code';
            const result = service.pauseTurnTimer(invalidAccessCode); 

            expect(result).toBeUndefined();
        });
    });

    describe('startEndGameTimer', () => {
        it('should initialize and start an end game timer with custom duration', () => {
            const customTurnDuration = TURN_DURATION;
            jest.spyOn(service, 'initializeTimer').mockReturnValue(mockTimer);
            jest.spyOn(service, 'startTimer');

            service.startEndGameTimer(testAccessCode, mockServer, customTurnDuration);

            expect(service.initializeTimer).toHaveBeenCalledWith(testAccessCode, customTurnDuration, SocketEvent.EndGameTimerExpired);
            expect(service.startTimer).toHaveBeenCalledWith(testAccessCode, mockServer, mockTimer, null);
        });
    });
});
