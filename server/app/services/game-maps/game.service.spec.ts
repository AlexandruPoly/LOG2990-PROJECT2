import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { MOCK_GAME_MAP_1 } from '@app/mocks/mock-games';
import { GameMapModel } from '@app/model/schema/game-map.schema';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { GameService } from './game.service';

describe('GameService', () => {
    let service: GameService;
    let model: {
        find: jest.Mock;
        findById: jest.Mock;
        findOne: jest.Mock;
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
            findOne: jest.fn(),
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

    describe('getGameSummaries', () => {
        it('should return an array of game summaries', async () => {
            const mockSummaries = [{ mapName: MOCK_GAME_MAP_1.mapName, mapSize: MOCK_GAME_MAP_1.mapSize }];
            model.find.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockSummaries) });

            const result = await service.getGameSummaries();

            expect(result).toEqual(mockSummaries);
            expect(model.find).toHaveBeenCalledWith({}, 'mapName mapSize gameMode isVisible lastModified mapImage mapComment');
            expect(model.find).toHaveBeenCalledTimes(1);
        });
    });

    describe('findGameById', () => {
        it('should return game details if game exists', async () => {
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(MOCK_GAME_MAP_1) });

            const result = await service.findGameById(MOCK_GAME_MAP_1._id || '');

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(model.findById).toHaveBeenCalledWith(MOCK_GAME_MAP_1._id);
        });

        it('should throw NotFoundException if game not found', async () => {
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

            await expect(service.findGameById('invalid-id')).rejects.toThrow(NotFoundException);
            expect(model.findById).toHaveBeenCalledWith('invalid-id');
        });
    });

    describe('create', () => {
        it('should create and return the newly created game', async () => {
            const createGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName,
                mapGrid: MOCK_GAME_MAP_1.mapGrid,
                mapSize: MOCK_GAME_MAP_1.mapSize,
                gameMode: MOCK_GAME_MAP_1.gameMode,
                mapImage: MOCK_GAME_MAP_1.mapImage,
                isVisible: MOCK_GAME_MAP_1.isVisible,
                lastModified: MOCK_GAME_MAP_1.lastModified,
            };

            model.create.mockResolvedValue(MOCK_GAME_MAP_1);
            model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

            const result = await service.create(createGameDto);

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(model.create).toHaveBeenCalledWith(createGameDto);
        });

        it('should throw ConflictException if a game with the same name already exists', async () => {
            const createGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName,
                mapGrid: MOCK_GAME_MAP_1.mapGrid,
                mapSize: MOCK_GAME_MAP_1.mapSize,
                gameMode: MOCK_GAME_MAP_1.gameMode,
                mapImage: MOCK_GAME_MAP_1.mapImage,
                isVisible: MOCK_GAME_MAP_1.isVisible,
                lastModified: MOCK_GAME_MAP_1.lastModified,
            };

            model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(MOCK_GAME_MAP_1) });

            await expect(service.create(createGameDto)).rejects.toThrow(ConflictException);
            expect(model.create).not.toHaveBeenCalled();
            expect(model.findOne).toHaveBeenCalledWith({ mapName: createGameDto.mapName });
        });
    });

    describe('updateOrCreate', () => {
        it('should update an existing game', async () => {
            const updateGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName,
                mapGrid: MOCK_GAME_MAP_1.mapGrid,
                mapSize: MOCK_GAME_MAP_1.mapSize,
                gameMode: MOCK_GAME_MAP_1.gameMode,
                mapImage: MOCK_GAME_MAP_1.mapImage,
                isVisible: MOCK_GAME_MAP_1.isVisible,
                lastModified: MOCK_GAME_MAP_1.lastModified,
            };

            const mockUpdatedGame = { _id: '1', ...updateGameDto };
            model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockUpdatedGame) });
            model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockUpdatedGame) });

            const result = await service.updateOrCreate('1', updateGameDto);

            expect(result).toEqual(mockUpdatedGame);
            expect(model.findById).toHaveBeenCalledWith('1');
            expect(model.findByIdAndUpdate).toHaveBeenCalledWith('1', updateGameDto, { new: true });
        });

        it('should throw ConflictException if a game with the same name already exists', async () => {
            const updateGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName,
                mapGrid: MOCK_GAME_MAP_1.mapGrid,
                mapSize: MOCK_GAME_MAP_1.mapSize,
                gameMode: MOCK_GAME_MAP_1.gameMode,
                mapImage: MOCK_GAME_MAP_1.mapImage,
                isVisible: MOCK_GAME_MAP_1.isVisible,
                lastModified: MOCK_GAME_MAP_1.lastModified,
            };

            const mockUpdatedGame = { _id: '1', ...updateGameDto };
            const conflictingGame = { _id: '2', ...updateGameDto };

            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(mockUpdatedGame) });
            model.findOne.mockReturnValue({ exec: jest.fn().mockResolvedValue(conflictingGame) });

            await expect(service.updateOrCreate('1', updateGameDto)).rejects.toThrow(ConflictException);

            expect(model.findOne).toHaveBeenCalledWith({ mapName: updateGameDto.mapName, _id: { $ne: '1' } });
        });

        it('should create a new game if not found', async () => {
            const createGameDto: CreateGameDto = {
                mapName: MOCK_GAME_MAP_1.mapName,
                mapGrid: MOCK_GAME_MAP_1.mapGrid,
                mapSize: MOCK_GAME_MAP_1.mapSize,
                gameMode: MOCK_GAME_MAP_1.gameMode,
                mapImage: MOCK_GAME_MAP_1.mapImage,
                isVisible: MOCK_GAME_MAP_1.isVisible,
                lastModified: MOCK_GAME_MAP_1.lastModified,
            };

            model.findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });
            model.create.mockResolvedValue(MOCK_GAME_MAP_1);

            const result = await service.updateOrCreate('1', createGameDto);

            expect(result).toEqual(MOCK_GAME_MAP_1);
            expect(model.findById).toHaveBeenCalledWith('1');
            expect(model.create).toHaveBeenCalledWith(createGameDto);
        });
    });

    describe('updateVisibility', () => {
        it('should update game visibility', async () => {
            const isVisible = false;
            model.findByIdAndUpdate.mockReturnValue({ exec: jest.fn().mockResolvedValue(undefined) });

            await service.updateVisibility('1', isVisible);

            expect(model.findByIdAndUpdate).toHaveBeenCalledWith('1', { isVisible });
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
