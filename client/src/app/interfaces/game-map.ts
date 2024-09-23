import { Tile } from './tile';

export interface GameMap {
    _id?: string;
    mapName: string;
    mapGrid: Tile[][];
    mapSize: number;
    gameMode: string;
    mapImage: string | null;
    spawnPointNumber: number;
    randomObjectNumber: number;
    isVisible: boolean;
    mapComment: string;
    lastModified: string;
}
