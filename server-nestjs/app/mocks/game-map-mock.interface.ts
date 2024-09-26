import { TileDto } from '@app/controllers/game/dto/tile.dto';

export interface GameMapServer {
    _id?: string;
    mapName: string;
    mapGrid: TileDto[][];
    mapSize: number;
    gameMode: string;
    mapImage: string | null;
    isVisible: boolean;
    mapComment: string;
    lastModified: string;
}
