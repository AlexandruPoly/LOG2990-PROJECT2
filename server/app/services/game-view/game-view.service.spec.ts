import { Test, TestingModule } from '@nestjs/testing';
import { GameViewService } from './game-view.service';
import { TimerManagementService } from '@app/services/timer-management/timer-management.service';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';

describe('GameViewService', () => {
    let service: GameViewService;
    let timerManagementService: TimerManagementService;
    const accessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameViewService,
                {
                    provide: TimerManagementService,
                    useValue: { initializeTimer: jest.fn() },
                },
            ],
        }).compile();

        service = module.get<GameViewService>(GameViewService);
        timerManagementService = module.get<TimerManagementService>(TimerManagementService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('initializeGameData', () => {
        it('should initialize game data with the correct characters and map', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const gameData = service.getGameData(accessCode);
            expect(gameData?.gameMap).toEqual(MOCK_GAME_1);
            expect(gameData?.playerList).toEqual([]);
            expect(timerManagementService.initializeTimer).toHaveBeenCalledWith(accessCode);
        });
    });

    describe('setGameMap', () => {
        it('should set game map correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setGameMap(accessCode, MOCK_GAME_1);
            expect(service.getGameMap(accessCode)).toEqual(MOCK_GAME_1);
        });
    });

    describe('getPlayerList', () => {
        it('should return the player list', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });
    });

    describe('getGameMap', () => {
        it('should return the game map', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const result = service.getGameMap(accessCode);
            expect(result).toEqual(MOCK_GAME_1);
        });
    });

    describe('setPlayerList', () => {
        it('should set player list correctly', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            service.setPlayerList(accessCode, MOCK_CHARACTER_LIST);
            const result = service.getPlayerList(accessCode);
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });
    });
});
