import { TileType } from 'src/const/const-tile';
import { Coordinate } from './coordinate';
import { Item } from './item';

export interface Tile {
    tileType: TileType;
    tileUrl: string;
    tileCoord: Coordinate;
    item?: Item;
}
