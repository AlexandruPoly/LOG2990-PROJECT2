import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { GameService } from './game.service';
import { GameMapModel } from '@app/model/schema/game-map.schema';
import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { mockGame1 } from '@app/mocks/mock-games';

describe('GameService', () => {
    let service: GameService;
    let model: {
        find: jest.Mock;
        findById: jest.Mock;
        findByIdAndUpdate: jest.Mock;
        findByIdAndDelete: jest.Mock;
        create: jest.Mock;
    };

    beforeEach(async () => {
        const mockMongooseModel = {
            find: jest.fn(),
            findById: jest.fn(),
            findByIdAndUpdate: jest.fn(),
            findByIdAndDelete: jest.fn(),
            create: jest.fn(),
            exec: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameService,
                {
                    provide: getModelToken(GameMapModel.name),
                    useValue: mockMongooseModel,
                },
            ],
        }).compile();

        service = module.get<GameService>(GameService);
        model = module.get(getModelToken(GameMapModel.name));
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findAll', () => {
        it('should return an array of games', async () => {
            const mockGames = [mockGame1];
            model.find.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockGames) });

            const result = await service.findAll();

            expect(result).toEqual(mockGames);
            expect(model.find).toHaveBeenCalledTimes(1);
        });
    });

    describe('create', () => {
        it('should create and return the newly created game', async () => {
            const createGameDto: CreateGameDto = {
                mapName: mockGame1.mapName,
                mapGrid: mockGame1.mapGrid,
                mapSize: mockGame1.mapSize,
                gameMode: mockGame1.gameMode,
                mapImage: mockGame1.mapImage,
                isVisible: mockGame1.isVisible,
                lastModified: mockGame1.lastModified,
            };

            model.create.mockResolvedValue(mockGame1);

            const result = await service.create(createGameDto);

            expect(result).toEqual(mockGame1);
            expect(model.create).toHaveBeenCalledWith(createGameDto);
        });
    });

    describe('updateOrCreate', () => {
        it('should update an existing game', async () => {
            const updateGameDto: CreateGameDto = {
                mapName: mockGame1.mapName,
                mapGrid: mockGame1.mapGrid,
                mapSize: mockGame1.mapSize,
                gameMode: mockGame1.gameMode,
                mapImage: mockGame1.mapImage,
                isVisible: mockGame1.isVisible,
                lastModified: mockGame1.lastModified,
            };

            const mockUpdatedGame = { _id: '1', ...updateGameDto };
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockUpdatedGame) });
            model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockUpdatedGame) });

            const result = await service.updateOrCreate('1', updateGameDto);

            expect(result).toEqual(mockUpdatedGame);
            expect(model.findById).toHaveBeenCalledWith('1');
            expect(model.findByIdAndUpdate).toHaveBeenCalledWith('1', updateGameDto, { new: true });
        });

        it('should create a new game if not found', async () => {
            const createGameDto: CreateGameDto = {
                mapName: mockGame1.mapName,
                mapGrid: mockGame1.mapGrid,
                mapSize: mockGame1.mapSize,
                gameMode: mockGame1.gameMode,
                mapImage: mockGame1.mapImage,
                isVisible: mockGame1.isVisible,
                lastModified: mockGame1.lastModified,
            };

            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
            model.create.mockResolvedValue(mockGame1);

            const result = await service.updateOrCreate('1', createGameDto);

            expect(result).toEqual(mockGame1);
            expect(model.findById).toHaveBeenCalledWith('1');
            expect(model.create).toHaveBeenCalledWith(createGameDto);
        });
    });

    describe('delete', () => {
        it('should delete the game if it exists', async () => {
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue({ _id: '1' }) });
            model.findByIdAndDelete.mockReturnValue({ exec: jest.fn().mockResolvedValue(undefined) });

            await service.delete('1');

            expect(model.findById).toHaveBeenCalledWith('1');
            expect(model.findByIdAndDelete).toHaveBeenCalledWith('1');
        });

        it('should throw NotFoundException if game not found', async () => {
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

            await expect(service.delete('invalid-id')).rejects.toThrow(NotFoundException);

            expect(model.findById).toHaveBeenCalledWith('invalid-id');
            expect(model.findByIdAndDelete).not.toHaveBeenCalled();
        });
    });
});
