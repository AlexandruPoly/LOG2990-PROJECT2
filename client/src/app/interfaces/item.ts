import { ItemType } from '../../const/const-items';
import { Coordinate } from './coordinate';

export interface Item {
    itemType: ItemType;
    itemUrl: string;
    itemCoord: Coordinate;
}
