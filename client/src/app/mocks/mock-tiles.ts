import { TileType, WATER_URL } from '@common/const-tile';
import { Tile } from '@common/tile';

export const MOCK_TILE: Tile = {
    tileType: TileType.Ground,
    tileUrl: 'http://example.com/tile.png',
    tileCoord: { x: 0, y: 0 },
    itemType: 'light saber',
};

export const MOCK_TILE_2: Tile = {
    tileType: TileType.Water,
    tileUrl: WATER_URL,
    tileCoord: { x: 2, y: 4 },
    itemType: 'light saber',
};

export const TILE_FRAME: Tile = {
    tileType: TileType.Ground,
    tileUrl: 'assets/ITEM_FRAME.png',
    tileCoord: { x: 0, y: 0 },
    itemType: 'item frame',
};
