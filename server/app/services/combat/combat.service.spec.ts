import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { MOCK_GAME_1, MOCK_GAME_2 } from '@app/mocks/mock-games';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Test, TestingModule } from '@nestjs/testing';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let service: CombatService;
    let gameViewService: GameViewService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [CombatService, GameViewService],
        }).compile();

        gameViewService = module.get<GameViewService>(GameViewService);
        service = module.get<CombatService>(CombatService);
    });

    const createCharacter = MOCK_CHARACTER_1;

    it('should initialize combat with correct player turn based on speed', () => {
        const firstTurnPlayer = service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        expect(service.playerOneSocketId).toBe('socket1');
        expect(service.playerTwoSocketId).toBe('socket2');
        expect(service.playerTurn).toBe(firstTurnPlayer);
    });

    it('should correctly handle an attack and update health on success', () => {
        const health = MOCK_CHARACTER_2.health;
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        service.attack();
        const result = service.attack();
        expect(result.attacker).toBe(MOCK_CHARACTER_1);
        expect(result.defender).toBe(MOCK_CHARACTER_2);
        expect(result.playerOneSocketId).toBe('socket1');
        expect(result.playerTwoSocketId).toBe('socket2');
        expect(MOCK_CHARACTER_2.health).toBe(health - 1);
    });

    it('should correctly handle an attack and do nothing on failure', () => {
        const health = MOCK_CHARACTER_1.health;
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_2, 'socket1', 'socket2');
        const result = service.attack();
        expect(result.attacker).toBe(MOCK_CHARACTER_2);
        expect(result.defender).toBe(MOCK_CHARACTER_1);
        expect(result.playerOneSocketId).toBe('socket1');
        expect(result.playerTwoSocketId).toBe('socket2');
        expect(MOCK_CHARACTER_1.health).toBe(health);
    });

    it('should attempt to flee and end fight on success for player 2', () => {
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
        const result = service.flee();
        expect(result.success).toBe(false);
        expect(service.playerTwoEvadeAttemptRemaining).toBe(1);
    });

    it('should attempt to flee and decrease attempts on failed for player 2', () => {
        service.startCombatInitialize(MOCK_CHARACTER_2, MOCK_CHARACTER_1, MOCK_GAME_1, 'socket1', 'socket2');
        jest.spyOn(Math, 'random').mockReturnValue(0.9);
        const result = service.flee();
        expect(result.success).toBe(true);
        expect(service.playerTwoEvadeAttemptRemaining).toBe(2);
    });

    it('should attempt to flee and end fight on success for player 1', () => {
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        service.attack();
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
        const result = service.flee();
        expect(result.success).toBe(false);
        expect(service.playerOneEvadeAttemptRemaining).toBe(1);
    });

    it('should attempt to flee and decrease attempts on failed for player 1', () => {
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        service.attack();
        jest.spyOn(Math, 'random').mockReturnValue(0.9);
        const result = service.flee();
        expect(result.success).toBe(true);
        expect(service.playerOneEvadeAttemptRemaining).toBe(2);
    });

    it('should swap turns after each turn', () => {
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        service.endTurn();
        expect(service.playerTurn).toBe(MOCK_CHARACTER_1);
        expect(service.playerNotTurn).toBe(MOCK_CHARACTER_2);
    });

    it('should reset players health correctly', () => {
        service.startCombatInitialize(MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_GAME_1, 'socket1', 'socket2');
        const healthStatus = service.resetPlayersHealth();
        expect(healthStatus.playerOneMaxHealth).toBe(MOCK_CHARACTER_1.health);
        expect(healthStatus.playerTwoMaxHealth).toBe(MOCK_CHARACTER_2.health);
    });
});
