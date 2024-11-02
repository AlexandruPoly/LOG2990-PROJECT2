import { Tile } from '@common/tile';

export interface GameMap {
    _id?: string;
    mapName: string;
    mapGrid: Tile[][];
    mapSize: number;
    gameMode: string;
    mapImage: string | null;
    isVisible: boolean;
    mapComment: string;
    lastModified: string;
}
