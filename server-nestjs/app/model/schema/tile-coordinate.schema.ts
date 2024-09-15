import { Schema } from "@nestjs/mongoose";

@Schema()
export class TileSchema {
    tileType: string;
    tileUrl: string;
}
export class CoordinateSchema {
    x: number;
    y: number;
}
