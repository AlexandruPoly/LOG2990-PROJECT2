import { TileType } from 'app/const/const-tile';
import { Coordinate } from '@common/coordinate';

export interface Tile {
    tileType: TileType;
    tileUrl: string;
    tileCoord: Coordinate;
    itemType?: string;
}
