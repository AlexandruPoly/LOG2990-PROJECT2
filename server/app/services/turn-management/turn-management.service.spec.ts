import { Timer } from '@app/interfaces/timer';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { MOCK_TIMER_1 } from '@app/mocks/mock-timers';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { GameUtils } from '@app/services/game-utils/game-utils.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { TurnManagementService } from './turn-management.service';

describe('TurnManagementService', () => {
    let service: TurnManagementService;
    let gameDataService: GameDataService;
    let timerService: TimerService;

    const mockEmit = jest.fn();
    const mockServer: Partial<Server> = {
        to: jest.fn().mockReturnValue({ emit: mockEmit }),
        emit: mockEmit,
    };

    const MOCK_ACCESS_CODE = 'room-123';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TurnManagementService,
                {
                    provide: GameDataService,
                    useValue: {
                        getActivePlayer: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        setActivePlayer: jest.fn(),
                        changeActivePlayerIndex: jest.fn(),
                        getCurrentTime: jest.fn().mockReturnValue(new Date().toISOString()),
                        setIsPostGame: jest.fn(),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        initializeTimer: jest.fn().mockReturnValue(MOCK_TIMER_1),
                        startTimer: jest.fn(),
                        pauseTimer: jest.fn(),
                        resumeTimer: jest.fn(),
                        deleteTimer: jest.fn(),
                        getTimer: jest.fn().mockReturnValue(MOCK_TIMER_1),
                        setCountDown: jest.fn(),
                    },
                },
                {
                    provide: Server,
                    useValue: {
                        to: jest.fn().mockReturnThis(),
                        emit: jest.fn(),
                    },
                },
                {
                    provide: EventEmitter2,
                    useValue: {
                        emit: jest.fn(),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        getReachableTilePath: jest.fn(),
                        calculateReachableTilesWithPaths: jest.fn(),
                        getMovementCostForTileType: jest.fn(),
                        getItemOnTile: jest.fn(),
                    },
                },
                {
                    provide: GameUtils,
                    useValue: {
                        calculatePossibleActions: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<TurnManagementService>(TurnManagementService);
        gameDataService = module.get<GameDataService>(GameDataService);
        timerService = module.get<TimerService>(TimerService);
    });

    describe('startBreak', () => {
        it('should start the break timer', () => {
            const initializeTimerSpy = jest.spyOn(timerService, 'initializeTimer').mockReturnValue({} as Timer);
            const resetPlayerInfoSpy = jest.spyOn(service, 'resetPlayerInfo').mockImplementation();
            const setActivePlayerSpy = jest.spyOn(gameDataService, 'setActivePlayer').mockImplementation();

            service.startBreak(mockServer as Server, MOCK_ACCESS_CODE);

            expect(initializeTimerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, expect.any(Number));
            expect(resetPlayerInfoSpy).toHaveBeenCalled();
            expect(setActivePlayerSpy).toHaveBeenCalled();
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.StartBreak, MOCK_CHARACTER_1.id);
            expect(timerService.startTimer).toHaveBeenCalled();
        });
    });

    describe('startTurn', () => {
        it('should start the turn timer', () => {
            const initializeTimerSpy = jest.spyOn(timerService, 'initializeTimer').mockReturnValue({} as Timer);
            const getActivePlayerSpy = jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_1);

            service.startTurn(mockServer as Server, MOCK_ACCESS_CODE);

            expect(initializeTimerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, expect.any(Number));
            expect(getActivePlayerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.LogMessage, expect.any(Object));
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_CHARACTER_1.socketId);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.StartTurn);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.BreakTimerExpired);
            expect(timerService.startTimer).toHaveBeenCalled();
        });
    });

    describe('startCombatTurn', () => {
        it('should start the combat turn timer', () => {
            const timerSpy = jest.spyOn(timerService, 'getTimer').mockImplementation();
            const combatDuration = 10;
            jest.spyOn(service, 'startBreak').mockImplementation();
            service.startCombatTurn('destination', mockServer as Server, MOCK_ACCESS_CODE, combatDuration, jest.fn());

            expect(timerSpy).toHaveBeenCalled();
            expect(timerService.setCountDown).toHaveBeenCalled();
            expect(timerService.startTimer).toHaveBeenCalled();
        });
    });

    describe('endTurn', () => {
        it('should end the turn and not send endTurn socketEvent if didActivePlayerLeft is true', () => {
            const getActivePlayerSpy = jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_1);
            const changeActivePlayerIndexSpy = jest.spyOn(gameDataService, 'changeActivePlayerIndex').mockImplementation();
            const startBreak = jest.spyOn(service, 'startBreak').mockImplementation();

            service.endTurn(mockServer as Server, MOCK_ACCESS_CODE, true);

            expect(getActivePlayerSpy).not.toHaveBeenCalled();
            expect(mockServer.emit).not.toHaveBeenCalledWith(SocketEvent.EndTurn);
            expect(changeActivePlayerIndexSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, 1);
            expect(startBreak).toHaveBeenCalledWith(mockServer, MOCK_ACCESS_CODE);
        });
        it('should end the turn and send endTurn socketEvent if didActivePlayerLeft is false', () => {
            const getActivePlayerSpy = jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_1);
            const changeActivePlayerIndexSpy = jest.spyOn(gameDataService, 'changeActivePlayerIndex').mockImplementation();
            const startBreak = jest.spyOn(service, 'startBreak').mockImplementation();

            service.endTurn(mockServer as Server, MOCK_ACCESS_CODE, false);

            expect(getActivePlayerSpy).toHaveBeenCalled();
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_CHARACTER_1.socketId);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.EndTurn);
            expect(changeActivePlayerIndexSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, 1);
            expect(startBreak).toHaveBeenCalledWith(mockServer, MOCK_ACCESS_CODE);
        });
    });

    describe('pauseTurnTimer', () => {
        it('should pause the turn timer', () => {
            const pauseTimerSpy = jest.spyOn(timerService, 'pauseTimer').mockImplementation();

            service.pauseTurnTimer(MOCK_ACCESS_CODE);

            expect(pauseTimerSpy).toHaveBeenCalledWith(MOCK_TIMER_1);
        });
    });

    describe('resumeTurnTimer', () => {
        it('should resume the turn timer', () => {
            const resumeTimerSpy = jest.spyOn(timerService, 'resumeTimer').mockImplementation();

            service.resumeTurnTimer(MOCK_ACCESS_CODE, mockServer as Server);

            expect(resumeTimerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, mockServer, MOCK_TIMER_1, expect.any(Function));
            expect(mockServer.to).toHaveBeenCalledWith(MOCK_CHARACTER_1.socketId);
            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.ResumeTurn);
        });
    });

    describe('resetPlayerInfo', () => {
        it('should reset the player info', () => {
            const player = MOCK_CHARACTER_1;
            player.movementLeft = 0;
            player.actionsLeft = 0;

            service.resetPlayerInfo(player);

            expect(player.movementLeft).toBe(player.speed);
            expect(player.actionsLeft).toBe(1);
        });
        it('should reset the player and adjust stats if it has hoverBoard', () => {
            const playerMovement = MOCK_CHARACTER_1.movementLeft;
            const player = MOCK_CHARACTER_1;
            player.inventory = [ItemType.HoverBoard];
            player.movementLeft = 0;
            player.actionsLeft = 0;

            service.resetPlayerInfo(player);

            expect(player.movementLeft).toBe(playerMovement * 2);
            expect(player.actionsLeft).toBe(1);
        });
    });

    describe('startEndGameTimer', () => {
        it('should start the end game timer', () => {
            const initializeTimerSpy = jest.spyOn(timerService, 'initializeTimer').mockReturnValue({} as Timer);

            service.startEndGameTimer(mockServer as Server, MOCK_ACCESS_CODE);

            expect(initializeTimerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE, expect.any(Number));
            expect(timerService.startTimer).toHaveBeenCalled();
        });
    });

    describe('endGame', () => {
        it('should end the game', () => {
            service.endGame(mockServer as Server, MOCK_ACCESS_CODE);

            expect(mockServer.emit).toHaveBeenCalledWith(SocketEvent.EndGameTimerExpired);
        });
    });

    describe('deleteTimer', () => {
        it('should delete the timer', () => {
            const deleteTimerSpy = jest.spyOn(timerService, 'deleteTimer').mockImplementation();

            service.deleteTimer(MOCK_ACCESS_CODE);

            expect(deleteTimerSpy).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        });
    });
});
