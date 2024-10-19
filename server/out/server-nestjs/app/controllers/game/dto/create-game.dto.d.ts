import { TileDto } from './tile.dto';
export declare class CreateGameDto {
    mapName: string;
    mapGrid: TileDto[][];
    mapSize: number;
    gameMode: string;
    isVisible: boolean;
    lastModified: string;
    mapImage: string;
}
