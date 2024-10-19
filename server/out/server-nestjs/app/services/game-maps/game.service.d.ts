import { Model } from 'mongoose';
import { CreateGameDto } from '@app/controllers/game/dto/create-game.dto';
import { GameMapModel } from '@app/model/schema/game-map.schema';
export declare class GameService {
    private gameModel;
    constructor(gameModel: Model<GameMapModel>);
    getGameSummaries(): Promise<Partial<GameMapModel>[]>;
    findGameById(id: string): Promise<GameMapModel>;
    create(createGameDto: CreateGameDto): Promise<GameMapModel>;
    updateOrCreate(id: string, updateGameDto: CreateGameDto): Promise<GameMapModel>;
    updateVisibility(id: string, isVisible: boolean): Promise<void>;
    delete(id: string): Promise<void>;
}
