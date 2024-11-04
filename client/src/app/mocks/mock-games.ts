import { GameMap } from '@app/interfaces/game-map';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Tile } from '@common/tile';

export const MOCK_GAME_1: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: '',
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};

export const MOCK_GAME_INVISIBLE: GameMap = {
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

export const MOCK_TILE: Tile = {
    tileType: TileType.Ground,
    tileUrl: 's',
    itemType: '',
    tileCoord: { x: 0, y: 0 },
};
export const MOCK_TILE_WALL: Tile = {
    tileType: TileType.Wall,
    tileUrl: 's',
    itemType: '',
    tileCoord: { x: 0, y: 0 },
};
export const MOCK_GAME_2: GameMap = {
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

export const MOCK_TILE_ITEM: Tile = {
    tileType: TileType.Ground,
    tileUrl: 's',
    itemType: ItemType.LightSaber,
    tileCoord: { x: 0, y: 0 },
};
export const MOCK_TILE_ITEM_2: Tile = {
    tileType: TileType.Ground,
    tileUrl: 's',
    itemType: ItemType.SpawnPoint,
    tileCoord: { x: 0, y: 0 },
};

export const MOCK_GAME_VALID: GameMap = {
    _id: '1',
    mapSize: 3,
    mapGrid: [
        [
            MOCK_TILE_ITEM,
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
    mapImage: '',
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};

export const MOCK_GAME_3: GameMap = {
    _id: 'a',
    mapSize: 10,
    mapGrid: [
        [MOCK_TILE, MOCK_TILE],
        [MOCK_TILE, MOCK_TILE],
    ],
    mapName: 'Game 2',
    gameMode: 'Classic',
    mapImage: '',
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '',
};

export const MOCK_GAME_INVALID: GameMap = {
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

export const MOCK_GAME_VALID_NO_ID: GameMap = {
    mapSize: 3,
    mapGrid: [
        [
            MOCK_TILE_ITEM,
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
