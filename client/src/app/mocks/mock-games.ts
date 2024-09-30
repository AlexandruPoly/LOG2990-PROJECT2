import { GameMap } from '@app/interfaces/game-map';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';

export const mockGame1: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};

export const mockGame2: GameMap = {
    _id: '2',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: 'Game 2',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};
export const mockGame3: GameMap = {
    _id: '2',
    mapSize: 10,
    mapGrid: [[], []],
    mapName: 'Game 2',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};

export const mockTile: Tile = {
    tileType: TileType.Ground,
    tileUrl: 's',
    itemType: '',
    tileCoord: { x: 0, y: 0 },
};
export const mockTileWall: Tile = {
    tileType: TileType.Wall,
    tileUrl: 's',
    itemType: '',
    tileCoord: { x: 0, y: 0 },
};
