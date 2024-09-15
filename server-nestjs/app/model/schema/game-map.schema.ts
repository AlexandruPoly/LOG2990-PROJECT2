import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { CoordinateSchema, TileSchema } from './tile-coordinate.schema';
@Schema()

export class GameMapModel extends Document {
    @Prop({ required: true })
    _id: string;

    @Prop({ required: true })
    mapName: string;

    @Prop({ required: true })
    mapGrid: TileSchema[][];

    @Prop({ required: true })
    mapSize: number;

    @Prop({ required: true })
    gameMode: string;

    @Prop({ type: Buffer })
    mapImage: Buffer;

    @Prop({ default: true })
    isVisible: boolean;

    @Prop({ required: true })
    mapComment: string;

    @Prop({ required: true })
    spawnPointNumber: number;

    @Prop({ required: true })
    objectNumber: number;

    @Prop({ required: true })
    spawnPointCoord: CoordinateSchema;

    @Prop({ required: true })
    objectCoord: CoordinateSchema;

    @Prop({ required: true })
    lastModified: string;
}

export const GameMapSchema = SchemaFactory.createForClass(GameMapModel);
