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
import { Document } from 'mongoose';
import { TileSchema } from './tile-coordinate.schema';
export declare class GameMapModel extends Document {
    mapName: string;
    mapGrid: TileSchema[][];
    mapSize: number;
    gameMode: string;
    mapImage: string;
    isVisible: boolean;
    mapComment: string;
    lastModified: string;
}
export declare const GAME_MAP_SCHEMA: import("mongoose").Schema<GameMapModel, import("mongoose").Model<GameMapModel, any, any, any, Document<unknown, any, GameMapModel> & GameMapModel & Required<{
    _id: unknown;
}>, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, GameMapModel, Document<unknown, {}, import("mongoose").FlatRecord<GameMapModel>> & import("mongoose").FlatRecord<GameMapModel> & Required<{
    _id: unknown;
}>>;
