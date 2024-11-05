import { COMBAT_TURN_DURATION, COMBAT_TURN_DURATION_NERF, FLEE_FAIL, FLEE_SUCCESS, ICE_DEBUFF } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MOCK_TILE_3, MOCK_TILE_1, MAX_DICE_D4, MAX_DICE_D6, MIN_DICE_D4, MIN_DICE_D6, MOCK_GAME_1 } from '@app/mocks/mock-games';
import { mockServer } from '@app/mocks/mock-server';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimerService } from '@app/services/timer/timer.service';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';
import { TileType } from '@common/const-tile';

describe('CombatService', () => {
    let service: CombatService;
    let timerService: TimerService;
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
                        getGameMapTile: jest.fn().mockReturnValue(MOCK_TILE_3),
                        resetPlayerHealth: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_1),
                        getPlayerList: jest.fn().mockReturnValue(MOCK_CHARACTER_LIST),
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

    describe('resetPlayerHealth', () => {
        it('should call resetPlayerHealth on GameViewService with the correct accessCode', () => {
            service.resetPlayerHealth(accessCode);
    
            expect(gameViewService.resetPlayerHealth).toHaveBeenCalledWith(accessCode);
        });
    });

    describe('rollBonusDice', () => {
        it('should return a D6 roll for an attacker when d6Attribute is "damage"', () => {
            const player = { ...MOCK_CHARACTER_1, d6Attribute: 'damage' };
            const role = 'attacker';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE_D6);
            expect(result).toBeLessThanOrEqual(MAX_DICE_D6);
        });

        it('should return a D6 roll for a defender when d6Attribute is "defense"', () => {
            const player = { ...MOCK_CHARACTER_2, d6Attribute: 'defense' };
            const role = 'defender';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE_D6);
            expect(result).toBeLessThanOrEqual(MAX_DICE_D6);
        });

        it('should return a D4 roll for an attacker when d6Attribute is not "damage"', () => {
            const player = { ...MOCK_CHARACTER_1, d6Attribute: 'defense' };
            const role = 'attacker';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE_D4);
            expect(result).toBeLessThanOrEqual(MAX_DICE_D4);
        });

        it('should return a D4 roll for a defender when d6Attribute is not "defense"', () => {
            const player = { ...MOCK_CHARACTER_2, d6Attribute: 'damage' };
            const role = 'defender';

            const result = service['rollBonusDice'](player, role);

            expect(result).toBeGreaterThanOrEqual(MIN_DICE_D4);
            expect(result).toBeLessThanOrEqual(MAX_DICE_D4);
        });
    });

    describe('respawnPlayer', () => {
        it('should set player position to the first possible respawn position', () => {
            jest.spyOn(gameViewService, 'getGameMap').mockReturnValue(MOCK_GAME_1);
            jest.spyOn(gameViewService, 'getPlayerList').mockReturnValue(MOCK_CHARACTER_LIST);
    
            service.respawnPlayer(accessCode, mockPlayerOne);
    
            expect(gameViewService.getGameMap).toHaveBeenCalledWith(accessCode);
            expect(gameViewService.getPlayerList).toHaveBeenCalledWith(accessCode);
            expect(mockPlayerOne.position).toEqual({ x: 0, y: 0 });
            expect(service['movementService'].getFirstPossibleRespawnPosition).toHaveBeenCalledWith(
                MOCK_GAME_1.mapGrid,
                mockPlayerOne.spawnPosition,
                mockPlayerOne.position,
                MOCK_CHARACTER_LIST
            );
        });
    });

    describe('verifyIceDebuff', () => {
        it('should return true if the tile type is Ice', () => {
            const playerPosition = { x: 1, y: 1 };
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(MOCK_TILE_3);
    
            const result = service['verifyIceDebuff'](playerPosition, accessCode);
    
            expect(result).toBe(true);
        });
    
        it('should return false if the tile type is not Ice', () => {
            const playerPosition = { x: 1, y: 1 };
            const nonIceTile = { ...MOCK_TILE_1, tileType: TileType.Ground };
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(nonIceTile);
    
            const result = service['verifyIceDebuff'](playerPosition, accessCode);
    
            expect(result).toBe(false);
        });
    
        it('should return false if there is no tile at the given position', () => {
            const playerPosition = { x: 1, y: 1 };
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(null);
    
            const result = service['verifyIceDebuff'](playerPosition, accessCode);
    
            expect(result).toBe(false);
        });
    });
});
