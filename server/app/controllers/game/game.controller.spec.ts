import { MOCK_GAME_MAP_1 } from '@app/mocks/mock-games';
import { GameMapModel } from '@app/model/schema/game-map.schema';
import { GameService } from '@app/services/game-maps/game.service';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateGameDto } from './dto/create-game.dto';
import { GameController } from './game.controller';

describe('GameController', () => {
    let controller: GameController;
    let gameService: GameService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [GameController],
            providers: [
                {
                    provide: GameService,
                    useValue: {
                        getGameSummaries: jest.fn(),
                        findGameById: jest.fn(),
                        create: jest.fn(),
                        updateOrCreate: jest.fn(),
                        delete: jest.fn(),
                        updateVisibility: jest.fn(),
                    },
                },
            ],
        }).compile();

        controller = module.get<GameController>(GameController);
        gameService = module.get<GameService>(GameService);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('getGameSummaries', () => {
        it('should return game summaries', async () => {
            const mockSummaries = [{ mapName: MOCK_GAME_MAP_1.mapName, mapSize: MOCK_GAME_MAP_1.mapSize }];
            jest.spyOn(gameService, 'getGameSummaries').mockResolvedValue(mockSummaries as Partial<GameMapModel>[]);

            const result = await controller.getGameSummaries();

            expect(result).toEqual(mockSummaries);
            expect(gameService.getGameSummaries).toHaveBeenCalledTimes(1);
        });
    });

    describe('getGameById', () => {
        it('should return game details', async () => {
            jest.spyOn(gameService, 'findGameById').mockResolvedValue(MOCK_GAME_MAP_1 as unknown as GameMapModel);

            const result = await controller.getGameById(MOCK_GAME_MAP_1._id || '');

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(gameService.findGameById).toHaveBeenCalledWith(MOCK_GAME_MAP_1._id);
        });

        it('should throw NotFoundException if game not found', async () => {
            const id = 'non-existing-id';
            jest.spyOn(gameService, 'findGameById').mockRejectedValue(new NotFoundException());

            await expect(controller.getGameById(id)).rejects.toThrow(NotFoundException);
            expect(gameService.findGameById).toHaveBeenCalledWith(id);
        });
    });

    describe('createGame', () => {
        it('should create and return the newly created game', async () => {
            const createGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName || '',
                mapGrid: MOCK_GAME_MAP_1.mapGrid || [],
                mapSize: MOCK_GAME_MAP_1.mapSize || 0,
                gameMode: MOCK_GAME_MAP_1.gameMode || '',
                mapImage: MOCK_GAME_MAP_1.mapImage || '',
                isVisible: MOCK_GAME_MAP_1.isVisible ?? true,
                lastModified: MOCK_GAME_MAP_1.lastModified || '',
            };

            jest.spyOn(gameService, 'create').mockResolvedValue(MOCK_GAME_MAP_1 as unknown as GameMapModel);

            const result = await controller.createGame(createGameDto);

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(gameService.create).toHaveBeenCalledWith(createGameDto);
        });
    });

    describe('updateOrCreateGame', () => {
        it('should update an existing game', async () => {
            const id = MOCK_GAME_MAP_1._id || '';
            const updateGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName || '',
                mapGrid: MOCK_GAME_MAP_1.mapGrid || [],
                mapSize: MOCK_GAME_MAP_1.mapSize || 0,
                gameMode: MOCK_GAME_MAP_1.gameMode || '',
                mapImage: MOCK_GAME_MAP_1.mapImage || '',
                isVisible: MOCK_GAME_MAP_1.isVisible ?? true,
                lastModified: MOCK_GAME_MAP_1.lastModified || '',
            };

            jest.spyOn(gameService, 'updateOrCreate').mockResolvedValue(MOCK_GAME_MAP_1 as unknown as GameMapModel);

            const result = await controller.updateOrCreateGame(id, updateGameDto);

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(gameService.updateOrCreate).toHaveBeenCalledWith(id, updateGameDto);
        });

        it('should create a new game if not found', async () => {
            const id = 'non-existing-id';
            const updateGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName || '',
                mapGrid: MOCK_GAME_MAP_1.mapGrid || [],
                mapSize: MOCK_GAME_MAP_1.mapSize || 0,
                gameMode: MOCK_GAME_MAP_1.gameMode || '',
                mapImage: MOCK_GAME_MAP_1.mapImage || '',
                isVisible: MOCK_GAME_MAP_1.isVisible ?? true,
                lastModified: MOCK_GAME_MAP_1.lastModified || '',
            };

            jest.spyOn(gameService, 'updateOrCreate').mockResolvedValue(MOCK_GAME_MAP_1 as unknown as GameMapModel);

            const result = await controller.updateOrCreateGame(id, updateGameDto);

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(gameService.updateOrCreate).toHaveBeenCalledWith(id, updateGameDto);
        });
    });

    describe('updateVisibility', () => {
        it('should update game visibility', async () => {
            const id = MOCK_GAME_MAP_1._id || '';
            const updateVisibilityDto = { isVisible: false };

            jest.spyOn(gameService, 'updateVisibility').mockResolvedValue(undefined);

            await controller.updateVisibility(id, updateVisibilityDto);

            expect(gameService.updateVisibility).toHaveBeenCalledWith(id, updateVisibilityDto.isVisible);
        });
    });

    describe('deleteGame', () => {
        it('should delete a game', async () => {
            const id = MOCK_GAME_MAP_1._id || '';
            jest.spyOn(gameService, 'delete').mockResolvedValue(undefined);

            await controller.deleteGame(id);

            expect(gameService.delete).toHaveBeenCalledWith(id);
        });

        it('should throw NotFoundException if game not found', async () => {
            const id = 'invalid-id';
            jest.spyOn(gameService, 'delete').mockRejectedValue(new NotFoundException());

            await expect(controller.deleteGame(id)).rejects.toThrow(NotFoundException);
            expect(gameService.delete).toHaveBeenCalledWith(id);
        });
    });
});
