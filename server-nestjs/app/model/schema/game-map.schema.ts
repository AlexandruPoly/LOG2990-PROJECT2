import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { CoordinateSchema, TileSchema } from './tile-coordinate.schema';

@Schema()
export class GameMapModel extends Document {
    @Prop({ required: true })
    mapName: string;

    @Prop({ required: true })
    mapGrid: TileSchema[][];

    @Prop({ required: true })
    mapSize: number;

    @Prop({ required: true })
    gameMode: string;

    @Prop({ required: false })
    mapImage: string;

    @Prop({ default: true })
    isVisible: boolean;

    @Prop({ required: true })
    mapComment: string;

    @Prop({ required: true })
    spawnPointNumber: number;

    @Prop({ required: true })
    randomObjectNumber: number;

    @Prop({ required: true })
    spawnPointCoord: CoordinateSchema;

    @Prop({ required: true })
    objectCoord: CoordinateSchema;

    @Prop({ required: true })
    lastModified: string;
}

export const GAME_MAP_SCHEMA = SchemaFactory.createForClass(GameMapModel);
