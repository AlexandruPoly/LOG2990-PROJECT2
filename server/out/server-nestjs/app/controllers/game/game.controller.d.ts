import { GameMapModel } from '@app/model/schema/game-map.schema';
import { GameService } from '@app/services/game-maps/game.service';
import { CreateGameDto } from './dto/create-game.dto';
export declare class GameController {
    private readonly gameService;
    constructor(gameService: GameService);
    getGameSummaries(): Promise<Partial<GameMapModel>[]>;
    getGameById(id: string): Promise<GameMapModel>;
    createGame(createGameDto: CreateGameDto): Promise<GameMapModel>;
    updateOrCreateGame(id: string, updateGameDto: CreateGameDto): Promise<GameMapModel>;
    updateVisibility(id: string, updateGameDto: {
        isVisible: boolean;
    }): Promise<void>;
    deleteGame(id: string): Promise<void>;
}
