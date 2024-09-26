import { TileType } from 'src/const/const-tile';
import { Coordinate } from './coordinate';

export interface Tile {
    tileType: TileType;
    tileUrl: string;
    tileCoord: Coordinate;
    itemType?: string;
}
