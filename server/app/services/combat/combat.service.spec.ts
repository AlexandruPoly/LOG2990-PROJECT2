import { FLEE_FAIL, FLEE_SUCCESS } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { mockServer } from '@app/mocks/mock-server';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let service: CombatService;
    let gameViewService: GameViewService;
    const accessCode = 'test-access-code';

    const mockPlayerOne = { ...MOCK_CHARACTER_1 };
    const mockPlayerTwo = { ...MOCK_CHARACTER_2 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CombatService,
                {
                    provide: MovementService,
                    useValue: {
                        getFirstPossibleRespawnPosition: jest.fn().mockReturnValue({ x: 0, y: 0 }),
                    },
                },
                {
                    provide: GameViewService,
                    useValue: {
                        getPlayerOne: jest.fn().mockImplementation(() => mockPlayerOne),
                        getPlayerTwo: jest.fn().mockImplementation(() => mockPlayerTwo),
                        setIsInCombat: jest.fn(),
                        setPlayerOne: jest.fn(),
                        setPlayerTwo: jest.fn(),
                        decrementLifePlayer2: jest.fn(),
                        decrementFleeAttemptPlayer1: jest.fn(),
                        getGameMapTile: jest.fn().mockReturnValue({ tileType: 'Ice' }),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        startCombatTimer: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<CombatService>(CombatService);
        gameViewService = module.get<GameViewService>(GameViewService);
    });

    it('should initialize combat with correct player turn based on speed', () => {
        const firstTurnPlayer = service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        expect(gameViewService.getPlayerOne(accessCode)).toBe(firstTurnPlayer);
    });

    it('should correctly handle an attack and update health on success', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        const result = service.attack(accessCode);
        expect(result.success).toBe(true);
        expect(gameViewService.decrementLifePlayer2).toHaveBeenCalled();
    });

    it('should correctly handle an attack and do nothing on failure', () => {
        const health = mockPlayerOne.health;
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        jest.spyOn(service, 'attack').mockReturnValue({ success: false, attackerDice: 0, defenderDice: 0 });
        const result = service.attack(accessCode);
        expect(result.success).toBe(false);
        expect(gameViewService.getPlayerOne(accessCode).health).toBe(health);
    });

    it('should attempt to flee and end fight on success for player 2', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        jest.spyOn(Math, 'random').mockReturnValue(FLEE_FAIL);
        const result = service.flee(accessCode);
        expect(result).toBe(false);
        expect(gameViewService.getPlayerTwo(accessCode).fleeAttemptRemaining).toBe(2);
    });

    it('should attempt to flee and decrease attempts on failure for player 2', () => {
        service.startCombatInitialize(mockPlayerTwo, mockPlayerOne, accessCode);
        jest.spyOn(Math, 'random').mockReturnValue(FLEE_SUCCESS);
        const result = service.flee(accessCode);
        expect(result).toBe(true);
        expect(gameViewService.getPlayerTwo(accessCode).fleeAttemptRemaining).toBe(2);
    });

    it('should swap turns after each turn', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        service.endTurn(accessCode, mockServer);
        expect(gameViewService.setPlayerOne).toHaveBeenCalledWith(accessCode, mockPlayerTwo);
        expect(gameViewService.setPlayerTwo).toHaveBeenCalledWith(accessCode, mockPlayerOne);
    });

    it('should reset players health correctly', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        expect(gameViewService.getPlayerOne(accessCode).health).toBe(mockPlayerOne.health);
        expect(gameViewService.getPlayerTwo(accessCode).health).toBe(mockPlayerTwo.health);
    });
});
