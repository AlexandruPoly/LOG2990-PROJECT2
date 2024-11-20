import { FLEE_FAIL, FLEE_SUCCESS, ICE_DEBUFF } from '@app/const/const-values';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MAX_DICE_D4, MAX_DICE_D6, MIN_DICE_D4, MIN_DICE_D6, MOCK_GAME_MAP_1, MOCK_TILE_1, MOCK_TILE_3 } from '@app/mocks/mock-games';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TileType } from '@common/const-tile';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let service: CombatService;
    let gameDataService: GameDataService;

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
                        getFirstAvailableTile: jest.fn().mockReturnValue({ x: 0, y: 0 }),
                    },
                },
                {
                    provide: GameDataService,
                    useValue: {
                        getPlayerAttacker: jest.fn().mockImplementation(() => mockPlayerOne),
                        getPlayerDefender: jest.fn().mockImplementation(() => mockPlayerTwo),
                        setIsInCombat: jest.fn(),
                        setPlayerAttacker: jest.fn(),
                        setPlayerDefender: jest.fn(),
                        decrementLifePlayer2: jest.fn(),
                        decrementFleeAttemptPlayer1: jest.fn(),
                        getGameMapTile: jest.fn().mockReturnValue(MOCK_TILE_3),
                        getDebugState: jest.fn().mockReturnValue(false),
                        resetPlayerHealth: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_MAP_1),
                        getPlayerList: jest.fn().mockReturnValue(MOCK_CHARACTER_LIST),
                        setGameMapTile: jest.fn(),
                        getTileString: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<CombatService>(CombatService);
        gameDataService = module.get<GameDataService>(GameDataService);
    });

    it('should initialize combat with correct player turn based on speed', () => {
        const firstTurnPlayer = service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        expect(gameDataService.getPlayerAttacker(accessCode)).toBe(firstTurnPlayer);
    });

    it('should correctly handle an attack with an ice debuff on the attacker', () => {
        jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValueOnce(MOCK_TILE_3);
        const health = mockPlayerTwo.health - 1;
        const result = service.attack(accessCode);

        expect(result.attackerDebuff).toBe(ICE_DEBUFF);
        expect(result.success).toBe(true);
        expect(gameDataService.setPlayerDefender).toHaveBeenCalledWith(accessCode, { ...mockPlayerTwo, health });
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
    });
    it('should attempt to flee and end fight on success for player 2', () => {
        service.startCombatInitialize(mockPlayerOne, mockPlayerTwo, accessCode);
        jest.spyOn(Math, 'random').mockReturnValue(FLEE_FAIL);
        const result = service.flee(accessCode);
        expect(result).toBe(false);
        expect(gameDataService.getPlayerDefender(accessCode).fleeAttemptRemaining).toBe(2);
    });

    it('should attempt to flee and decrease attempts on failure for player 2', () => {
        service.startCombatInitialize(mockPlayerTwo, mockPlayerOne, accessCode);
        jest.spyOn(Math, 'random').mockReturnValue(FLEE_SUCCESS);
        const result = service.flee(accessCode);
        expect(result).toBe(true);
        expect(gameDataService.getPlayerDefender(accessCode).fleeAttemptRemaining).toBe(2);
    });

    it('should swap turns after each turn', () => {
        service.endTurn(accessCode);
        expect(gameDataService.setPlayerAttacker).toHaveBeenCalledWith(accessCode, mockPlayerTwo);
        expect(gameDataService.setPlayerDefender).toHaveBeenCalledWith(accessCode, mockPlayerOne);
    });

    it('should set the next turn duration to COMBAT_TURN_DURATION_NERF if next player has no flee attempts remaining', () => {
        mockPlayerTwo.fleeAttemptRemaining = 0;
        service.endTurn(accessCode);
    });

    describe('resetPlayerHealth', () => {
        it('should call resetPlayerHealth on GameDataService with the correct accessCode', () => {
            service.resetPlayerHealth(accessCode);

            expect(gameDataService.setPlayerAttacker).toHaveBeenCalled();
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
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue(MOCK_CHARACTER_LIST);

            service.respawnPlayer(accessCode, mockPlayerOne);

            expect(gameDataService.getGameMap).toHaveBeenCalledWith(accessCode);
            expect(gameDataService.getPlayerList).toHaveBeenCalledWith(accessCode);
            expect(mockPlayerOne.position).toEqual({ x: 0, y: 0 });
            expect(service['movementService'].getFirstAvailableTile).toHaveBeenCalledWith(
                MOCK_GAME_MAP_1.mapGrid,
                mockPlayerOne.spawnPosition,
                mockPlayerOne,
                MOCK_CHARACTER_LIST,
                false,
            );
        });
    });

    describe('verifyIceDebuff', () => {
        it('should return true if the tile type is Ice', () => {
            const playerPosition = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(MOCK_TILE_3);

            const result = service['verifyIceDebuff'](playerPosition, accessCode);

            expect(result).toBe(true);
        });

        it('should return false if the tile type is not Ice', () => {
            const playerPosition = { x: 1, y: 1 };
            const nonIceTile = { ...MOCK_TILE_1, tileType: TileType.Ground };
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(nonIceTile);

            const result = service['verifyIceDebuff'](playerPosition, accessCode);

            expect(result).toBe(false);
        });

        it('should return false if there is no tile at the given position', () => {
            const playerPosition = { x: 1, y: 1 };
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(null);

            const result = service['verifyIceDebuff'](playerPosition, accessCode);

            expect(result).toBe(false);
        });
    });
    describe('dropAllItems', () => {
        it('should drop all items from the player inventory', () => {
            const player = { ...MOCK_CHARACTER_1, inventory: ['item1', 'item2'] };
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_1);

            service.dropAllItems(accessCode, player);

            expect(player.inventory).toEqual([]);
            expect(gameDataService.getGameMap).toHaveBeenCalledWith(accessCode);
        });
    });
});
