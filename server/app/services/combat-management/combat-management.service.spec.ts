import { Test, TestingModule } from '@nestjs/testing';
import { CombatManagementService } from './combat-management.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Server } from 'socket.io';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { COMBAT_TURN_DURATION, MAX_GAMES_WON } from '@app/const/const-values';
import { SocketEvent } from '@common/cons-socket-events';
import { LogMessage } from '@common/cons-log';

describe('CombatManagementService', () => {
    let service: CombatManagementService;
    let combatService: CombatService;
    let gameViewService: GameViewService;
    let timeService: TimeService;
    let timerService: TimerService;
    let server: Server;

    const accessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CombatManagementService,
                {
                    provide: CombatService,
                    useValue: {
                        startCombatInitialize: jest.fn(),
                        attack: jest.fn(),
                        flee: jest.fn(),
                        endTurn: jest.fn(),
                    },
                },
                {
                    provide: GameViewService,
                    useValue: {
                        getPlayerOne: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getPlayerTwo: jest.fn().mockReturnValue(MOCK_CHARACTER_2),
                        getPlayerList: jest.fn().mockReturnValue([MOCK_CHARACTER_1, MOCK_CHARACTER_2]),
                        getActivePlayer: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        resetPlayerHealth: jest.fn(),
                        setPlayerOne: jest.fn(),
                    },
                },
                {
                    provide: TimeService,
                    useValue: {
                        getCurrentTime: jest.fn().mockReturnValue(0),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        pauseTurnTimer: jest.fn(),
                        startCombatTimer: jest.fn(),
                        resumeTimer: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<CombatManagementService>(CombatManagementService);
        combatService = module.get<CombatService>(CombatService);
        gameViewService = module.get<GameViewService>(GameViewService);
        timeService = module.get<TimeService>(TimeService);
        timerService = module.get<TimerService>(TimerService);

        server = {
            to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        } as unknown as Server;
    });

    describe('handleCombatStart', () => {
        it('should start combat timer and emit CombatStarted and LogMessage events', () => {
            service.handleCombatStart(accessCode, MOCK_CHARACTER_1, MOCK_CHARACTER_2, server);

            expect(timerService.pauseTurnTimer).toHaveBeenCalledWith(accessCode);
            expect(timerService.startCombatTimer).toHaveBeenCalledWith(
                accessCode,
                server,
                COMBAT_TURN_DURATION,
                [MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId]
            );
            expect(server.to).toHaveBeenCalledWith([MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId]);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.CombatStart,
                sentTime: timeService.getCurrentTime(),
                userName2: MOCK_CHARACTER_2.name,
                is2PlayersToShow: true,
            });
        });
    });

    describe('handlePlayerAttack', () => {
        it('should end combat and emit CombatEnd if defender health is zero', () => {
            jest.spyOn(combatService, 'attack').mockReturnValue({ success: true, attackerDice: 4, defenderDice: 2 });
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue({ ...MOCK_CHARACTER_2, health: 0 });

            service.handlePlayerAttack(server, accessCode);

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.CombatEnd,
                sentTime: timeService.getCurrentTime(),
                userName2: MOCK_CHARACTER_2.name,
                is2PlayersToShow: true,
            });
        });

        it('should emit PlayerAttacked if defender health is above zero', () => {
            jest.spyOn(combatService, 'attack').mockReturnValue({ success: true, attackerDice: 4, defenderDice: 2 });

            service.handlePlayerAttack(server, accessCode);

            expect(server.to).toHaveBeenCalledWith([MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId]);
            expect(server.to(accessCode).emit).not.toHaveBeenCalledWith(SocketEvent.GameEnded);
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode, server);
        });
    });

    describe('handlePlayerFlee', () => {
        it('should end combat and emit CombatFleeSucceed if flee is successful', () => {
            jest.spyOn(combatService, 'flee').mockReturnValue(true);

            service.handlePlayerFlee(server, accessCode);

            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: timeService.getCurrentTime(),
                userName2: MOCK_CHARACTER_2.name,
            });
        });

        it('should emit PlayerFailFlee if flee fails', () => {
            jest.spyOn(combatService, 'flee').mockReturnValue(false);

            service.handlePlayerFlee(server, accessCode);

            expect(server.to([MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId]).emit).toHaveBeenCalledWith(
                SocketEvent.PlayerFailFlee,
                {
                    playerOne: MOCK_CHARACTER_1,
                    userName: MOCK_CHARACTER_1.name,
                    message: LogMessage.CombatFleeFailed,
                    sentTime: timeService.getCurrentTime(),
                    userName2: MOCK_CHARACTER_2.name,
                }
            );
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode, server);
        });
    });

    describe('combatEnd', () => {
        it('should emit GameEnded if playerOne wins the game', () => {
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue([MOCK_CHARACTER_1, MOCK_CHARACTER_2]);

            const playerWithMaxWins = { ...MOCK_CHARACTER_1, gamesWon: MAX_GAMES_WON };

            service.combatEnd(server, accessCode, playerWithMaxWins, MOCK_CHARACTER_2);

            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.GameEnded, {
                playerWon: playerWithMaxWins,
                playerList: gameViewService.getPlayerList(accessCode),
            });
        });

        it('should emit TimerExpired if active player is defeated', () => {
            jest.spyOn(gameViewService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_1);

            const defeatedPlayer = { ...MOCK_CHARACTER_1, health: 0 };

            service.combatEnd(server, accessCode, defeatedPlayer, MOCK_CHARACTER_2);

            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.TimerExpired, accessCode);
        });

        it('should reset player health and resume timer if no player is defeated', () => {
            const playerWithHealth = { ...MOCK_CHARACTER_1, health: 5 };

            service.combatEnd(server, accessCode, playerWithHealth, MOCK_CHARACTER_2);

            expect(gameViewService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
            expect(timerService.resumeTimer).toHaveBeenCalledWith(accessCode, server);
        });
    });
});
