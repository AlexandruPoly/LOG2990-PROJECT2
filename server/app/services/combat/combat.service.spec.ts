import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NERF, FLEE_FAIL, FLEE_SUCCESS, ICE_DEBUFF } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { MOCK_TILE_1, MOCK_TILE_3 } from '@app/mocks/mock-games';
import { mockServer } from '@app/mocks/mock-server';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let service: CombatService;
    let timerService: TimerService;
    let gameViewService: GameViewService;

    const accessCode = 'test-access-code';
    const MAX_DICE = 6;
    const MIN_DICE = 6;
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
                        getGameMapTile: jest.fn().mockReturnValue(MOCK_TILE_3),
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
        timerService = module.get<TimerService>(TimerService);
    });

    it('should initialize combat with correct player turn based on speed', () => {
        const firstTurnPlayer = service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        expect(gameViewService.getPlayerOne(accessCode)).toBe(firstTurnPlayer);
    });

    it('should correctly handle an attack with an ice debuff on the attacker', () => {
        jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValueOnce(MOCK_TILE_3);

        const result = service.attack(accessCode);

        expect(result.attackerDebuff).toBe(ICE_DEBUFF);
        expect(result.success).toBe(true);
        expect(gameViewService.decrementLifePlayer2).toHaveBeenCalled();
    });

    it('should correctly handle an attack with an ice debuff on the defender', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);

        jest.spyOn(service as unknown as { rollBonusDice: jest.Mock }, 'rollBonusDice')
            .mockReturnValueOnce(0)
            .mockReturnValueOnce(0);

        mockPlayerOne.damage = 5;
        mockPlayerTwo.defense = 10;

        const result = service.attack(accessCode);

        expect(result.defenderDebuff).toBe(ICE_DEBUFF);
        expect(result.success).toBe(false);
        expect(gameViewService.decrementLifePlayer2).not.toHaveBeenCalled();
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

    it('should set the next turn duration to COMBAT_TURN_DURATION_NERF if next player has no flee attempts remaining', () => {
        mockPlayerTwo.fleeAttemptRemaining = 0;
        service.endTurn(accessCode, mockServer);

        expect(timerService.startCombatTimer).toHaveBeenCalledWith(accessCode, mockServer, COMBAT_TURN_DURATION_NERF, [
            mockPlayerOne.socketId,
            mockPlayerTwo.socketId,
        ]);
    });

    it('should set the next turn duration to COMBAT_TURN_DURATION if next player has flee attempts remaining', () => {
        mockPlayerTwo.fleeAttemptRemaining = 1;
        service.endTurn(accessCode, mockServer);

        expect(timerService.startCombatTimer).toHaveBeenCalledWith(accessCode, mockServer, COMBAT_TURN_DURATION, [
            mockPlayerOne.socketId,
            mockPlayerTwo.socketId,
        ]);
    });

    it('should reset players health correctly', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        expect(gameViewService.getPlayerOne(accessCode).health).toBe(mockPlayerOne.health);
        expect(gameViewService.getPlayerTwo(accessCode).health).toBe(mockPlayerTwo.health);
    });

    describe('rollBonusDice', () => {
        it('should return a D6 roll for an attacker when d4Attribute is not "damage"', () => {
            const player = { ...MOCK_CHARACTER_1, d4Attribute: 'defense' };
            const role = 'attacker';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE);
            expect(result).toBeLessThanOrEqual(MAX_DICE);
        });

        it('should return a D6 roll for a defender when d4Attribute is not "defense"', () => {
            const player = { ...MOCK_CHARACTER_2, d4Attribute: 'damage' };
            const role = 'defender';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE);
            expect(result).toBeLessThanOrEqual(MAX_DICE);
        });
    });
    describe('verifyIceDebuff', () => {
        it('should return false if the tile is not ice', () => {
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(MOCK_TILE_1);

            const result = service['verifyIceDebuff']({ x: 1, y: 1 }, accessCode);

            expect(result).toBe(false);
        });
    });
});
