import { MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { TimerService } from '@app/services/timer/timer.service';
import { Test, TestingModule } from '@nestjs/testing';
import { GameViewService } from './game-view.service';

describe('GameViewService', () => {
    let service: GameViewService;
    let timerService: TimerService;
    const accessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameViewService,
                {
                    provide: TimerService,
                    useValue: {
                        initializeTimer: jest.fn(),
                        storeTimer: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<GameViewService>(GameViewService);
        timerService = module.get<TimerService>(TimerService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('initializeGameData', () => {
        it('should initialize game data with the correct characters and map', () => {
            service.initializeGameData(accessCode, MOCK_GAME_1);
            const MOCK_TIMER = { countDown: 0, expirationEvent: '', interval: null, timeStamp: 0 };
            const gameData = service.getGameData(accessCode);
            expect(gameData?.gameMap).toEqual(MOCK_GAME_1);
            expect(gameData?.playerList).toEqual([]);
            expect(timerService.storeTimer).toHaveBeenCalledWith(accessCode, MOCK_TIMER);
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
