/// <reference types="mongoose/types/aggregate" />
/// <reference types="mongoose/types/callback" />
/// <reference types="mongoose/types/collection" />
/// <reference types="mongoose/types/connection" />
/// <reference types="mongoose/types/cursor" />
/// <reference types="mongoose/types/document" />
/// <reference types="mongoose/types/error" />
/// <reference types="mongoose/types/expressions" />
/// <reference types="mongoose/types/helpers" />
/// <reference types="mongoose/types/middlewares" />
/// <reference types="mongoose/types/indexes" />
/// <reference types="mongoose/types/models" />
/// <reference types="mongoose/types/mongooseoptions" />
/// <reference types="mongoose/types/pipelinestage" />
/// <reference types="mongoose/types/populate" />
/// <reference types="mongoose/types/query" />
/// <reference types="mongoose/types/schemaoptions" />
/// <reference types="mongoose/types/schematypes" />
/// <reference types="mongoose/types/session" />
/// <reference types="mongoose/types/types" />
/// <reference types="mongoose/types/utility" />
/// <reference types="mongoose/types/validation" />
/// <reference types="mongoose/types/virtuals" />
/// <reference types="mongoose/types/inferschematype" />
/// <reference types="mongoose/types/inferrawdoctype" />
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
