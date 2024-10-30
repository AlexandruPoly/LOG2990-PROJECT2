import { Test, TestingModule } from '@nestjs/testing';
import { GameViewService } from './game-view.service';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { MOCK_CHARACTER_LIST } from '@app/mocks/mock-character';

describe('GameViewService', () => {
    let service: GameViewService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [GameViewService],
        }).compile();

        service = module.get<GameViewService>(GameViewService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('setCharacters', () => {
        it('should set character list correctly', () => {
            service.setCharacters(MOCK_CHARACTER_LIST);
            expect(service.getCharacters()).toEqual(MOCK_CHARACTER_LIST);
        });
    });

    describe('setGameMap', () => {
        it('should set game map correctly', () => {
            service.setGameMap(MOCK_GAME_1);
            expect(service.getGameMap()).toEqual(MOCK_GAME_1);
        });
    });

    describe('getCharacters', () => {
        it('should return the character list', () => {
            service.setCharacters(MOCK_CHARACTER_LIST);
            const result = service.getCharacters();
            expect(result).toEqual(MOCK_CHARACTER_LIST);
        });
    });

    describe('getGameMap', () => {
        it('should return the game map', () => {
            service.setGameMap(MOCK_GAME_1);
            const result = service.getGameMap();
            expect(result).toEqual(MOCK_GAME_1);
        });
    });
});
