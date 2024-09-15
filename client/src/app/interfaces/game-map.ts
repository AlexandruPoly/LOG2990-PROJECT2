import { Coordinate } from './coordinate';
import { Tile } from './tile';

export interface GameMap {
    _id?: string;
    mapName: string;
    mapGrid: Tile[][];
    mapSize: number;
    gameMode: string;
    mapImage: ImageBitmap | null;
    spawnPointNumber: number;
    objectNumber: number;
    isVisible: boolean;
    mapComment: string;
    spawnPointCoord: Coordinate[];
    objectCoord: Coordinate[];
    lastModified: string;
}
