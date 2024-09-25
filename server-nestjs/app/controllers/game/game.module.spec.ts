import { Test, TestingModule } from '@nestjs/testing';
import { GameController } from './game.controller';
import { GameService } from '@app/services/game.service';
import { getModelToken } from '@nestjs/mongoose';
import { GameMapModel } from '@app/model/schema/game-map.schema';

describe('GameModule', () => {
    let module: TestingModule;

    beforeEach(async () => {
        const mockMongooseModel = {
            find: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
        };

        module = await Test.createTestingModule({
            controllers: [GameController],
            providers: [
                GameService,
                {
                    provide: getModelToken(GameMapModel.name),
                    useValue: mockMongooseModel,
                },
            ],
        }).compile();
    });

    it('should define the GameModule', () => {
        expect(module).toBeDefined();
    });

    it('should include GameController', () => {
        const gameController = module.get<GameController>(GameController);
        expect(gameController).toBeDefined();
    });

    it('should include GameService', () => {
        const gameService = module.get<GameService>(GameService);
        expect(gameService).toBeDefined();
    });
});
