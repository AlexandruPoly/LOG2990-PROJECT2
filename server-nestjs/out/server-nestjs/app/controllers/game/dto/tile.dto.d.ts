import { TileType } from '@app/const/const-tile';
import { CoordinateDto } from './coordinate.dto';
export declare class TileDto {
    tileType: TileType;
    tileUrl: string;
    itemType: string;
    tileCoord: CoordinateDto;
}
