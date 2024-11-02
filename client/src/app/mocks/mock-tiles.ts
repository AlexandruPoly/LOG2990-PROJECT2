import { Tile } from '@common/tile';
import { TileType } from '@common/const-tile';

export const MOCK_TILE: Tile = {
    tileType: TileType.Ground,
    tileUrl: 'http://example.com/tile.png',
    tileCoord: { x: 0, y: 0 },
    itemType: 'light saber',
};
