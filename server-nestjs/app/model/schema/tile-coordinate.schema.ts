import { Schema } from '@nestjs/mongoose';

@Schema()
export class CoordinateSchema {
    x: number;
    y: number;
}
export class TileSchema {
    tileType: string;
    tileUrl: string;
    tileCoord: CoordinateSchema;
    itemType: string;
}
