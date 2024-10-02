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

export const mockGameInvisible: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: '',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: false,
    mapComment: 'Commentaire',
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

export const mockTileItem: Tile = {
    tileType: TileType.Ground,
    tileUrl: 's',
    itemType: 's',
    tileCoord: { x: 0, y: 0 },
};

export const mockGameValid: GameMap = {
    _id: '1',
    mapSize: 3,
    mapGrid: [
        [
            mockTileItem,
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 0 } },
        ],
        [
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 0, y: 1 } },
            { tileType: TileType.ClosedDoor, tileUrl: '', tileCoord: { x: 1, y: 1 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 2, y: 1 } },
        ],
        [
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 2 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 2 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 2 } },
        ],
    ],
    mapName: 'Game 1',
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

export const mockGameInvalid: GameMap = {
    _id: '1',
    mapSize: 3,
    mapGrid: [
        [
            { tileType: TileType.OpenedDoor, tileUrl: '', tileCoord: { x: 0, y: 0 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 2, y: 0 } },
        ],
        [
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 1 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 1, y: 1 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 2, y: 1 } },
        ],
        [
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 0, y: 2 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 1, y: 2 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 2 } },
        ],
    ],
    mapName: '',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: '',
    lastModified: '',
};

export const mockGameValidNoId: GameMap = {
    mapSize: 3,
    mapGrid: [
        [
            mockTileItem,
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 0 } },
        ],
        [
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 0, y: 1 } },
            { tileType: TileType.ClosedDoor, tileUrl: '', tileCoord: { x: 1, y: 1 } },
            { tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 2, y: 1 } },
        ],
        [
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 2 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 2 } },
            { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 2 } },
        ],
    ],
    mapName: 'Game 1',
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
