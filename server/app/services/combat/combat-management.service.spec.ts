import { COMBAT_TURN_DURATION, FAKE_HEALTH_IS_ACTIVE, FAKE_HEALTH_NOT_ACTIVE, MAX_GAMES_WON } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { CombatService } from '@app/services/combat/combat.service';
import { GameViewService } from '@app/services/game-data/game-data.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { CombatManagementService } from './combat-management.service';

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
                        respawnPlayer: jest.fn(),
                    },
                },
                {
                    provide: GameViewService,
                    useValue: {
                        getPlayerOne: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getPlayerTwo: jest.fn().mockReturnValue(MOCK_CHARACTER_2),
                        getPlayerList: jest.fn().mockReturnValue([MOCK_CHARACTER_1, MOCK_CHARACTER_2]),
                        getActivePlayer: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getActivePlayerId: jest.fn().mockReturnValue(MOCK_CHARACTER_1.id),
                        resetPlayerHealth: jest.fn(),
                        setPlayerOne: jest.fn(),
                        setIsInCombat: jest.fn(),
                        getIsInCombat: jest.fn().mockReturnValue(true),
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

    describe('handlePlayerAttack', () => {
        it('should end combat and emit CombatEnd if defender health is zero', () => {
            jest.spyOn(combatService, 'attack').mockReturnValue({ success: true, attackerDice: 4, defenderDice: 2 });
            const defender = { ...MOCK_CHARACTER_2, health: 0 };
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(defender);

            service.handlePlayerAttack(server, accessCode);

            expect(combatService.respawnPlayer).toHaveBeenCalledWith(accessCode, defender);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.CombatEnd,
                sentTime: timeService.getCurrentTime(),
                userName2: MOCK_CHARACTER_2.name,
                is2PlayersToShow: true,
            });
        });
    });

    describe('handlePlayerExit', () => {
        const playerData = { ...MOCK_CHARACTER_1 };
        const inactivePlayer = { ...MOCK_CHARACTER_2, gamesWon: 0 };

        beforeEach(() => {
            playerData.health = 10;
            playerData.gamesWon = 0;
            inactivePlayer.health = 10;
            inactivePlayer.gamesWon = 0;
        });

        it('should return immediately if not in combat', () => {
            jest.spyOn(gameViewService, 'getIsInCombat').mockReturnValue(false);

            service.handlePlayerExit(accessCode, playerData, server, true);

            expect(gameViewService.getPlayerOne).not.toHaveBeenCalled();
            expect(gameViewService.getPlayerTwo).not.toHaveBeenCalled();
        });

        it('should set active player health to FAKE_HEALTH_IS_ACTIVE and end combat', () => {
            jest.spyOn(gameViewService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameViewService, 'getPlayerOne').mockReturnValue(playerData);
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(inactivePlayer);
            jest.spyOn(service, 'combatEnd').mockImplementation();

            service.handlePlayerExit(accessCode, playerData, server, true);

            expect(playerData.health).toBe(FAKE_HEALTH_IS_ACTIVE);
            expect(inactivePlayer.gamesWon).toBe(1);
            expect(service.combatEnd).toHaveBeenCalledWith(server, accessCode, inactivePlayer, playerData);
        });

        it('should set inactive player health to FAKE_HEALTH_NOT_ACTIVE and end combat', () => {
            jest.spyOn(gameViewService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameViewService, 'getPlayerOne').mockReturnValue(inactivePlayer);
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(playerData);
            jest.spyOn(service, 'combatEnd').mockImplementation();

            service.handlePlayerExit(accessCode, playerData, server, false);

            expect(playerData.health).toBe(FAKE_HEALTH_NOT_ACTIVE);
            expect(inactivePlayer.gamesWon).toBe(1);
            expect(service.combatEnd).toHaveBeenCalledWith(server, accessCode, inactivePlayer, playerData);
        });
    });
    describe('handleCombatStart', () => {
        it('should start combat and emit events correctly', () => {
            const playerOne = MOCK_CHARACTER_1;
            const playerTwo = MOCK_CHARACTER_2;

            jest.spyOn(timerService, 'pauseTurnTimer');
            jest.spyOn(timerService, 'startCombatTimer');
            jest.spyOn(combatService, 'startCombatInitialize').mockReturnValue(playerOne);
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue('0');

            service.handleCombatStart(accessCode, playerOne, playerTwo, server);

            expect(timerService.pauseTurnTimer).toHaveBeenCalledWith(accessCode);

            expect(timerService.startCombatTimer).toHaveBeenCalledWith(accessCode, server, COMBAT_TURN_DURATION, [
                playerOne.socketId,
                playerTwo.socketId,
            ]);

            expect(combatService.startCombatInitialize).toHaveBeenCalledWith(playerOne, playerTwo, accessCode);

            expect(server.to).toHaveBeenCalledWith([playerOne.socketId, playerTwo.socketId]);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatStarted, {
                playerOne,
                playerTwo: gameViewService.getPlayerTwo(accessCode),
            });

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: playerOne.name,
                message: LogMessage.CombatStart,
                sentTime: timeService.getCurrentTime(),
                userName2: playerTwo.name,
                is2PlayersToShow: true,
            });
        });
    });
    describe('handlePlayerAttack', () => {
        it('should emit PlayerAttacked event and call endTurn when defender health is greater than 0', () => {
            const mockResponse = { success: true, attackerDice: 4, defenderDice: 2 };
            jest.spyOn(combatService, 'attack').mockReturnValue(mockResponse);

            const attacker = { ...MOCK_CHARACTER_1 };
            const defender = { ...MOCK_CHARACTER_2, health: 5 };
            jest.spyOn(gameViewService, 'getPlayerOne').mockReturnValue(attacker);
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(defender);

            jest.spyOn(combatService, 'endTurn').mockImplementation();
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue('0');

            service.handlePlayerAttack(server, accessCode);

            expect(server.to).toHaveBeenCalledWith([attacker.socketId, defender.socketId]);
            expect(server.to([attacker.socketId, defender.socketId]).emit).toHaveBeenCalledWith(SocketEvent.PlayerAttacked, {
                attacker,
                defender,
                attackData: mockResponse,
                sentTime: '0',
            });
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode, server);
        });
    });

    describe('handlePlayerFlee', () => {
        it('should emit CombatFleeSucceed event and call combatEnd when flee attempt is successful', () => {
            jest.spyOn(combatService, 'flee').mockReturnValue(true);
            const playerOne = { ...MOCK_CHARACTER_1 };
            const playerTwo = { ...MOCK_CHARACTER_2 };

            jest.spyOn(gameViewService, 'getPlayerOne').mockReturnValue(playerOne);
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(playerTwo);
            jest.spyOn(service, 'combatEnd').mockImplementation();
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue('0');

            service.handlePlayerFlee(server, accessCode);

            expect(service.combatEnd).toHaveBeenCalledWith(server, accessCode, playerOne, playerTwo);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: playerOne.name,
                message: LogMessage.CombatFleeSucceed,
                sentTime: '0',
                userName2: playerTwo.name,
            });
        });

        it('should emit PlayerFailFlee event and call endTurn when flee attempt fails', () => {
            jest.spyOn(combatService, 'flee').mockReturnValue(false);
            const playerOne = { ...MOCK_CHARACTER_1 };
            const playerTwo = { ...MOCK_CHARACTER_2 };

            jest.spyOn(gameViewService, 'getPlayerOne').mockReturnValue(playerOne);
            jest.spyOn(gameViewService, 'getPlayerTwo').mockReturnValue(playerTwo);
            jest.spyOn(combatService, 'endTurn').mockImplementation();
            jest.spyOn(timeService, 'getCurrentTime').mockReturnValue('0');

            service.handlePlayerFlee(server, accessCode);

            expect(server.to).toHaveBeenCalledWith([playerOne.socketId, playerTwo.socketId]);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.PlayerFailFlee, {
                playerOne,
                userName: playerOne.name,
                message: LogMessage.CombatFleeFailed,
                sentTime: '0',
                userName2: playerTwo.name,
            });
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode, server);
        });
    });

    describe('combatEnd', () => {
        it('should emit GameEnded event and reset player health when playerOne wins the maximum games', () => {
            const playerOne = { ...MOCK_CHARACTER_1, gamesWon: MAX_GAMES_WON };
            const playerTwo = { ...MOCK_CHARACTER_2 };

            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue([playerOne, playerTwo]);
            jest.spyOn(gameViewService, 'resetPlayerHealth');

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameViewService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(gameViewService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.GameEnded, {
                playerWon: playerOne,
                playerList: [playerOne, playerTwo],
            });
        });
        it('should set hasActivePlayerBeenDefeated to true if the active player has health <= 0', () => {
            const playerOne = { ...MOCK_CHARACTER_1, health: 0 };
            const playerTwo = { ...MOCK_CHARACTER_2, health: 10 };
            jest.spyOn(gameViewService, 'getActivePlayerId').mockReturnValue(playerOne.id);
            jest.spyOn(gameViewService, 'resetPlayerHealth');

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameViewService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(gameViewService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.TimerExpired, accessCode);
        });

        it('should set hasActivePlayerBeenDefeated to true if either player has health equal to FAKE_HEALTH_IS_ACTIVE', () => {
            const playerOne = { ...MOCK_CHARACTER_1, health: FAKE_HEALTH_IS_ACTIVE };
            const playerTwo = { ...MOCK_CHARACTER_2, health: 10 };
            jest.spyOn(gameViewService, 'resetPlayerHealth');
            jest.spyOn(gameViewService, 'getActivePlayerId').mockReturnValue(playerOne.id);

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameViewService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(gameViewService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.TimerExpired, accessCode);
        });
    });
});
