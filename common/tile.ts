import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';

export interface Tile {
    tileType: TileType;
    tileUrl: string;
    tileCoord: Coordinate;
    itemType?: string;
}
