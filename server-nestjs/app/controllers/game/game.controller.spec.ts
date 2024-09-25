import { Test, TestingModule } from '@nestjs/testing';
import { GameController } from './game.controller';
import { GameService } from '@app/services/game.service';
import { CreateGameDto } from './dto/create-game.dto';
import { NotFoundException } from '@nestjs/common';
import { mockGame1 } from '@app/mocks/mock-games'; // Using one mock game
import { GameMapModel } from '@app/model/schema/game-map.schema';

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
                        findAll: jest.fn(),
                        create: jest.fn(),
                        updateOrCreate: jest.fn(),
                        delete: jest.fn(),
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

    describe('getAllGames', () => {
        it('should return an array of games', async () => {
            jest.spyOn(gameService, 'findAll').mockResolvedValue([mockGame1 as unknown as GameMapModel]);

            const result = await controller.getAllGames();

            expect(result).toEqual([mockGame1]);
            expect(gameService.findAll).toHaveBeenCalledTimes(1);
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
