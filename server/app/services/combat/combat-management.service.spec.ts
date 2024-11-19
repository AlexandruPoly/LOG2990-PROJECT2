import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NO_FLEE } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_NO_FLEE_ATTEMPTS, MOCK_EMPTY_PLAYER_STAT } from '@app/mocks/mock-character';
import { CombatService } from '@app/services/combat/combat.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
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
                        resetPlayerHealth: jest.fn(),
                        dropAllItems: jest.fn(),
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
                        getActivePlayerIndex: jest.fn().mockReturnValue(0),
                        resetPlayerHealth: jest.fn(),
                        setPlayerOne: jest.fn(),
                        setIsInCombat: jest.fn(),
                        getIsInCombat: jest.fn().mockReturnValue(true),
                        getCurrentTime: jest.fn().mockReturnValue('0'),
                        changeActivePlayerIndex: jest.fn(),
                        getGameMap: jest.fn(),
                        getGameStats: jest.fn(),
                    },
                },

                {
                    provide: TurnManagementService,
                    useValue: {
                        pauseTurnTimer: jest.fn(),
                        resumeTimer: jest.fn(),
                        startCombatTurn: jest.fn(),
                        startEndGameTimer: jest.fn(),
                        resumeTurnTimer: jest.fn(),
                        endTurn: jest.fn(),
                    },
                },
                {
                    provide: EventEmitter2,
                    useValue: {
                        emit: jest.fn(),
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

    describe('startCombatTimer', () => {
        it('should start a 5 second combat timer if the player still has flee attempts left', () => {
            service.startCombatTimer(accessCode, [MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId], server);

            expect(turnManagementService.startCombatTurn).toHaveBeenCalledWith(
                [MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId],
                server,
                accessCode,
                COMBAT_TURN_DURATION,
                expect.any(Function),
            );
        });

        it('should start a 3 second combat timer if the player has no flee attempts left', () => {
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(MOCK_CHARACTER_NO_FLEE_ATTEMPTS);

            service.startCombatTimer(accessCode, [MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId], server);

            expect(turnManagementService.startCombatTurn).toHaveBeenCalledWith(
                [MOCK_CHARACTER_1.socketId, MOCK_CHARACTER_2.socketId],
                server,
                accessCode,
                COMBAT_TURN_DURATION_NO_FLEE,
                expect.any(Function),
            );
        });
    });

    describe('handlePlayerAttack', () => {
        it('should end combat and emit CombatEnd if defender health is zero', () => {
            const respawnPlayerSpy = jest.spyOn(combatService, 'respawnPlayer');
            jest.spyOn(combatService, 'attack').mockReturnValue({ success: true, attackerDice: 4, defenderDice: 2 });
            const defender = { ...MOCK_CHARACTER_2, health: 0 };
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(defender);
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(MOCK_CHARACTER_1);

            service.handlePlayerAttack(server, accessCode);

            expect(respawnPlayerSpy).toHaveBeenCalledWith(accessCode, defender);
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
        const activePlayer = { ...MOCK_CHARACTER_1 };
        const inactivePlayer = { ...MOCK_CHARACTER_2 };

        beforeEach(() => {
            activePlayer.health = 10;
            activePlayer.playerStat.totalWin = 0;
            inactivePlayer.health = 10;
            inactivePlayer.playerStat.totalWin = 0;
        });

        it('should return immediately if not in combat', () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(false);

            service.handlePlayerExit(accessCode, activePlayer, server, false);

            expect(gameDataService.getPlayerAttacker).not.toHaveBeenCalled();
            expect(gameDataService.getPlayerDefender).not.toHaveBeenCalled();
        });

        it("should end combat by disconnect and increase the defending player's amount of games won", () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(activePlayer);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(inactivePlayer);
            jest.spyOn(service, 'combatEndByDisconnect').mockImplementation();

            service.handlePlayerExit(accessCode, activePlayer, server, false);

            expect(inactivePlayer.playerStat.totalWin).toBe(1);
            expect(service.combatEndByDisconnect).toHaveBeenCalledWith(server, accessCode, activePlayer, inactivePlayer, false);
        });

        it("should end combat by disconnect and increase the attacking player's amount of games won", () => {
            jest.spyOn(gameDataService, 'getIsInCombat').mockReturnValue(true);
            jest.spyOn(gameDataService, 'getPlayerAttacker').mockReturnValue(inactivePlayer);
            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(activePlayer);
            jest.spyOn(service, 'combatEndByDisconnect').mockImplementation();

            service.handlePlayerExit(accessCode, activePlayer, server, true);

            expect(inactivePlayer.playerStat.totalWin).toBe(1);
            expect(service.combatEndByDisconnect).toHaveBeenCalledWith(server, accessCode, activePlayer, inactivePlayer, true);
        });
    });
    describe('handleCombatStart', () => {
        it('should start combat and emit events correctly', () => {
            const playerOne = { ...MOCK_CHARACTER_1 };
            const playerTwo = { ...MOCK_CHARACTER_2 };
            const startCombatInitializeSpy = jest.spyOn(combatService, 'startCombatInitialize').mockReturnValue(playerOne);

            jest.spyOn(gameDataService, 'getPlayerDefender').mockReturnValue(playerTwo);

            service.handleCombatStart(accessCode, playerOne, playerTwo, server);

            expect(startCombatInitializeSpy).toHaveBeenCalledWith(playerOne, playerTwo, accessCode);

            expect(server.to).toHaveBeenCalledWith([playerOne.socketId, playerTwo.socketId]);
            expect(server.to([playerOne.socketId, playerTwo.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatStarted, {
                playerOne,
                playerTwo,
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
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode);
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
            expect(combatService.endTurn).toHaveBeenCalledWith(accessCode);
        });
    });

    describe('combatEnd', () => {
        it('should emit GameEnded event and end the game when a player wins the maximum games', () => {
            const playerOne = { ...MOCK_CHARACTER_1, playerStat: { ...MOCK_EMPTY_PLAYER_STAT, totalWin: 3 } };
            const playerTwo = { ...MOCK_CHARACTER_2, health: 0 };

            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerOne, playerTwo]);

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.GameEnded, {
                playerWon: playerOne,
                playerList: [playerOne, playerTwo],
            });
        });

        it('should emit GameEnded event and end turn if defeated player is active player', () => {
            const playerOne = { ...MOCK_CHARACTER_1 };
            const playerTwo = { ...MOCK_CHARACTER_2 };
            const endTurnSpy = jest.spyOn(turnManagementService, 'endTurn');

            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerOne, playerTwo]);
            jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(playerTwo);

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(endTurnSpy).toHaveBeenCalledWith(server, accessCode);
        });

        it('should emit GameEnded event and resume turn if defeated player is not active player', () => {
            const playerOne = { ...MOCK_CHARACTER_1 };
            const playerTwo = { ...MOCK_CHARACTER_2 };
            const resumeTurnTimerSpy = jest.spyOn(turnManagementService, 'resumeTurnTimer');

            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([playerOne, playerTwo]);
            jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(playerOne);

            service.combatEnd(server, accessCode, playerOne, playerTwo);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne,
                playerTwo,
            });
            expect(resumeTurnTimerSpy).toHaveBeenCalledWith(accessCode, server);
        });
    });

    describe('combatEndByDisconnect', () => {
        const playerQuit = { ...MOCK_CHARACTER_1 };
        const playerWon = { ...MOCK_CHARACTER_2 };

        it('should set isInCombat to false and reset player health', () => {
            service.combatEndByDisconnect(server, accessCode, playerQuit, playerWon, false);

            expect(gameDataService.setIsInCombat).toHaveBeenCalledWith(accessCode, false);
            expect(combatService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
        });

        it('should adjust active player index if necessary', () => {
            service.combatEndByDisconnect(server, accessCode, playerQuit, playerWon, true);

            expect(gameDataService.changeActivePlayerIndex).toHaveBeenCalledWith(accessCode, -1);
        });

        it('should emit LogMessage and CombatEnded events to the correct sockets', () => {
            service.combatEndByDisconnect(server, accessCode, playerQuit, playerWon, true);

            expect(server.to).toHaveBeenCalledWith(accessCode);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
                userName: playerWon.name,
                message: LogMessage.CombatEndByDisconnect,
                sentTime: '0',
                userName2: playerQuit.name,
                is2PlayersToShow: true,
            });

            expect(server.to).toHaveBeenCalledWith([playerWon.socketId]);
            expect(server.to([playerWon.socketId]).emit).toHaveBeenCalledWith(SocketEvent.CombatEnded, {
                playerOne: playerWon,
                playerTwo: playerQuit,
            });
        });

        it('should not adjust active player index if active player index is less than playerQuit index', () => {
            service.combatEndByDisconnect(server, accessCode, playerWon, playerWon, true);

            expect(gameDataService.changeActivePlayerIndex).not.toHaveBeenCalled();
        });
    });
});
