"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockGame1 = void 0;
const const_tile_1 = require("../const/const-tile");
const mockTile1 = {
    tileType: const_tile_1.TileType.Ground,
    tileUrl: 'some-url',
    itemType: 'item-type',
    tileCoord: { x: 0, y: 0 },
};
const mockTile2 = {
    tileType: const_tile_1.TileType.Water,
    tileUrl: 'another-url',
    itemType: undefined,
    tileCoord: { x: 1, y: 1 },
};
exports.mockGame1 = {
    _id: '1',
    mapSize: 2,
    mapGrid: [
        [mockTile1, mockTile2],
        [mockTile2, mockTile1],
    ],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '2023-09-23',
};
//# sourceMappingURL=mock-games.js.map