import { FAKE_HEALTH_IS_ACTIVE, FAKE_HEALTH_NOT_ACTIVE, MAX_GAMES_WON } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { CombatService } from '@app/services/combat/combat.service';
import { GameDataService } from '@app/services/game-data/game-data.service';

import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { TurnManagementService } from '../turn-management/turn-management.service';
import { CombatManagementService } from './combat-management.service';

describe('CombatManagementService', () => {
    let service: CombatManagementService;
    let combatService: CombatService;
    let gameDataService: GameDataService;
    let turnManagementService: TurnManagementService;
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
                    provide: GameDataService,
                    useValue: {
                        getPlayerAttacker: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getPlayerDefender: jest.fn().mockReturnValue(MOCK_CHARACTER_2),
                        getPlayerList: jest.fn().mockReturnValue([MOCK_CHARACTER_1, MOCK_CHARACTER_2]),
                        getActivePlayer: jest.fn().mockReturnValue(MOCK_CHARACTER_1),
                        getActivePlayerId: jest.fn().mockReturnValue(MOCK_CHARACTER_1.id),
                        resetPlayerHealth: jest.fn(),
                        setPlayerOne: jest.fn(),
                        setIsInCombat: jest.fn(),
                        getIsInCombat: jest.fn().mockReturnValue(true),
                        getCurrentTime: jest.fn().mockReturnValue('0'),
                    },
                },

                {
                    provide: TurnManagementService,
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
        gameDataService = module.get<GameDataService>(GameDataService);
        turnManagementService = module.get<TurnManagementService>(TurnManagementService);

        server = {
            to: jest.fn().mockReturnValue({ emit: jest.fn() }),
        } as unknown as Server;
    });

    describe('handlePlayerAttack', () => {
        it('should end combat and emit CombatEnd if defender health is zero', () => {
            jest.spyOn(combatService, 'attack').mockReturnValue({ success: true, attackerDice: 4, defenderDice: 2 });
            const defender = { ...MOCK_CHARACTER_2, health: 0 };
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(MOCK_CHARACTER_1);

            service.handlePlayerAttack(server, accessCode);

            expect(combatService.respawnPlayer).toHaveBeenCalledWith(accessCode, defender);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: MOCK_CHARACTER_1.name,
                message: LogMessage.CombatEnd,
                sentTime: gameDataService.getCurrentTime(),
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
            playerData.playerStat.totalWin = 0;
            inactivePlayer.health = 10;
            inactivePlayer.gamesWon = 0;
        });

        it('should return immediately if not in combat', () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(false);

            service.handlePlayerExit(accessCode, playerData, server);

            expect(gameDataService.getPlayerAttacker).not.toHaveBeenCalled();
            expect(gameDataService.getPlayerDefender).not.toHaveBeenCalled();
        });

        it('should set active player health to FAKE_HEALTH_IS_ACTIVE and end combat', () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(playerData);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(inactivePlayer);
            jest.spyOn(service, 'combatEnd').mockImplementation();

            service.handlePlayerExit(accessCode, playerData, server);

            expect(playerData.health).toBe(FAKE_HEALTH_IS_ACTIVE);
            expect(inactivePlayer.gamesWon).toBe(1);
            expect(service.combatEnd).toHaveBeenCalledWith(server, accessCode, inactivePlayer, playerData);
        });

        it('should set inactive player health to FAKE_HEALTH_NOT_ACTIVE and end combat', () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(inactivePlayer);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(playerData);
            jest.spyOn(service, 'combatEnd').mockImplementation();

            service.handlePlayerExit(accessCode, playerData, server);

            expect(playerData.health).toBe(FAKE_HEALTH_NOT_ACTIVE);
            expect(inactivePlayer.gamesWon).toBe(1);
            expect(service.combatEnd).toHaveBeenCalledWith(server, accessCode, inactivePlayer, playerData);
        });
    });
    describe('handleCombatStart', () => {
        it('should start combat and emit events correctly', () => {
            const playerOne = MOCK_CHARACTER_1;
            const playerTwo = MOCK_CHARACTER_2;

            jest.spyOn(combatService, 'startCombatInitialize').mockReturnValue(playerOne);

            service.handleCombatStart(accessCode, playerOne, playerTwo, server);

            expect(combatService.startCombatInitialize).toHaveBeenCalledWith(playerOne, playerTwo, accessCode);

            expect(server.to).toHaveBeenCalledWith([playerOne.socketId, playerTwo.socketId]);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatStarted, {
                playerOne,
                playerTwo: gameDataService.getPlayerAttacker(accessCode),
            });

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: playerOne.name,
                message: LogMessage.CombatStart,
                sentTime: gameDataService.getCurrentTime(),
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
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(attacker);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(defender);

            jest.spyOn(combatService, 'endTurn').mockImplementation();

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

            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(playerOne);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(playerTwo);
            jest.spyOn(service, 'combatEnd').mockImplementation();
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

            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(playerOne);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(playerTwo);
            jest.spyOn(combatService, 'endTurn').mockImplementation();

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

            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerOne, playerTwo]);

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.GameEnded, {
                playerWon: playerOne,
                playerList: [playerOne, playerTwo],
            });
        });
        it('should set hasActivePlayerBeenDefeated to true if the active player has health <= 0', () => {
            const playerOne = { ...MOCK_CHARACTER_1, health: 0 };
            const playerTwo = { ...MOCK_CHARACTER_2, health: 10 };

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.TimerExpired, accessCode);
        });

        it('should set hasActivePlayerBeenDefeated to true if either player has health equal to FAKE_HEALTH_IS_ACTIVE', () => {
            const playerOne = { ...MOCK_CHARACTER_1, health: FAKE_HEALTH_IS_ACTIVE };
            const playerTwo = { ...MOCK_CHARACTER_2, health: 10 };
            service.combatEnd(server, accessCode, playerOne, playerTwo);
            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.TimerExpired, accessCode);
        });
    });
});
