import { mockGame1 } from '@app/mocks/mock-games';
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
            const mockSummaries = [{ mapName: mockGame1.mapName, mapSize: mockGame1.mapSize }];
            jest.spyOn(gameService, 'getGameSummaries').mockResolvedValue(mockSummaries as Partial<GameMapModel>[]);

            const result = await controller.getGameSummaries();

            expect(result).toEqual(mockSummaries);
            expect(gameService.getGameSummaries).toHaveBeenCalledTimes(1);
        });
    });

    describe('getGameById', () => {
        it('should return game details', async () => {
            jest.spyOn(gameService, 'findGameById').mockResolvedValue(mockGame1 as unknown as GameMapModel);

            const result = await controller.getGameById(mockGame1._id || '');

            expect(result).toEqual(mockGame1);
            expect(gameService.findGameById).toHaveBeenCalledWith(mockGame1._id);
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
                mapName: mockGame1.mapName || '',
                mapGrid: mockGame1.mapGrid || [],
                mapSize: mockGame1.mapSize || 0,
                gameMode: mockGame1.gameMode || '',
                mapImage: mockGame1.mapImage || '',
                isVisible: mockGame1.isVisible ?? true,
                lastModified: mockGame1.lastModified || '',
            };

            jest.spyOn(gameService, 'create').mockResolvedValue(mockGame1 as unknown as GameMapModel);

            const result = await controller.createGame(createGameDto);

            expect(result).toEqual(mockGame1);
            expect(gameService.create).toHaveBeenCalledWith(createGameDto);
        });
    });

    describe('updateOrCreateGame', () => {
        it('should update an existing game', async () => {
            const id = mockGame1._id || '';
            const updateGameDto: CreateGameDto = {
                mapName: mockGame1.mapName || '',
                mapGrid: mockGame1.mapGrid || [],
                mapSize: mockGame1.mapSize || 0,
                gameMode: mockGame1.gameMode || '',
                mapImage: mockGame1.mapImage || '',
                isVisible: mockGame1.isVisible ?? true,
                lastModified: mockGame1.lastModified || '',
            };

            jest.spyOn(gameService, 'updateOrCreate').mockResolvedValue(mockGame1 as unknown as GameMapModel);

            const result = await controller.updateOrCreateGame(id, updateGameDto);

            expect(result).toEqual(mockGame1);
            expect(gameService.updateOrCreate).toHaveBeenCalledWith(id, updateGameDto);
        });

        it('should create a new game if not found', async () => {
            const id = 'non-existing-id';
            const updateGameDto: CreateGameDto = {
                mapName: mockGame1.mapName || '',
                mapGrid: mockGame1.mapGrid || [],
                mapSize: mockGame1.mapSize || 0,
                gameMode: mockGame1.gameMode || '',
                mapImage: mockGame1.mapImage || '',
                isVisible: mockGame1.isVisible ?? true,
                lastModified: mockGame1.lastModified || '',
            };

            jest.spyOn(gameService, 'updateOrCreate').mockResolvedValue(mockGame1 as unknown as GameMapModel);

            const result = await controller.updateOrCreateGame(id, updateGameDto);

            expect(result).toEqual(mockGame1);
            expect(gameService.updateOrCreate).toHaveBeenCalledWith(id, updateGameDto);
        });
    });

    describe('updateVisibility', () => {
        it('should update game visibility', async () => {
            const id = mockGame1._id || '';
            const updateVisibilityDto = { isVisible: false };

            jest.spyOn(gameService, 'updateVisibility').mockResolvedValue(undefined);

            await controller.updateVisibility(id, updateVisibilityDto);

            expect(gameService.updateVisibility).toHaveBeenCalledWith(id, updateVisibilityDto.isVisible);
        });
    });

    describe('deleteGame', () => {
        it('should delete a game', async () => {
            const id = mockGame1._id || '';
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
