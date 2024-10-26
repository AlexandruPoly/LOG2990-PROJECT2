import { TileType } from '@app/const/const-tile';
import { Character } from '@app/interfaces/character';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let service: CombatService;
    let gameViewService: GameViewService;
    const evadeSuccess = 0.9;
    const evadeFail = 0.1;

    const mockGameMap: GameMap = {
        mapName: 'Test Map',
        mapSize: 10,
        gameMode: 'Test Mode',
        mapImage: 'test-image.png',
        mapGrid: [
            [
                { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 0 } },
                { tileType: TileType.Ice, tileUrl: '', tileCoord: { x: 0, y: 1 } },
            ],
            [
                { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
                { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 1 } },
            ],
        ],
        isVisible: true,
        mapComment: '',
        lastModified: '',
    };

    const player1: Character = { speed: 10, health: 100, damage: 15, defense: 5, d4Attribute: 'damage' } as Character;
    const player2: Character = { speed: 5, health: 100, damage: 10, defense: 10, d4Attribute: 'defense' } as Character;
    const player1Coordinate: Coordinate = { x: 0, y: 0 };
    const player2Coordinate: Coordinate = { x: 1, y: 1 };

    beforeEach(async () => {
        gameViewService = { gameMap: mockGameMap } as GameViewService;

        const module: TestingModule = await Test.createTestingModule({
            providers: [CombatService, { provide: GameViewService, useValue: gameViewService }],
        }).compile();

        service = module.get<CombatService>(CombatService);
        service.startCombatInitialize(player1, player2, mockGameMap, 'id1', 'id2');
    });

    it('should initialize combat correctly', () => {
        expect(service.playerOneMaxHealth).toBe(player1.health);
        expect(service.playerTwoMaxHealth).toBe(player2.health);
        expect(service.playerTurn).toBe(player1);
        expect(service.playerNotTurn).toBe(player2);
    });

    //     it('should execute attack correctly with damage and defense', () => {
    //         const success = service.attack();
    //         expect(success).toBe(true);
    //     });

    //     it('should fail attack if damage is less than defense', () => {
    //         service.playerTurn = { ...player1, damage: 5 } as Character;
    //         const success = service.attack();
    //         expect(success).toBe(false);
    //     });

    //     it('should handle evading successfully for player one', () => {
    //         jest.spyOn(Math, 'random').mockReturnValue(evadeSuccess);
    //         const result = service.flee();
    //         expect(result).toBe(true);
    //     });

    //     it('should handle failing evade for player one', () => {
    //         jest.spyOn(Math, 'random').mockReturnValue(evadeFail);
    //         const result = service.flee();
    //         expect(result).toBe(false);
    //         expect(service.playerOneEvadeAttemptRemaining).toBe(1);
    //     });

    //     it('should change turn correctly on endTurn', () => {
    //         service.endTurn();
    //         expect(service.playerTurn).toBe(player2);
    //         expect(service.playerNotTurn).toBe(player1);
    //         service.endTurn();
    //         expect(service.playerTurn).toBe(player1);
    //         expect(service.playerNotTurn).toBe(player2);
    //     });

    //     it('should reset player health to max after combat', () => {
    //         player1.health = 50;
    //         player2.health = 30;
    //         service..resetHealthPlayers(player1, player2);
    //         expect(player1.health).toBe(service.playerOneMaxHealth);
    //         expect(player2.health).toBe(service.playerTwoMaxHealth);
    //     });

    //     afterEach(() => {
    //         jest.clearAllMocks();
    //     });
});
