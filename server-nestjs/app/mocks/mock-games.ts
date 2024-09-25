import { GameMapServer } from '@app/mocks/game-map-mock.interface';
import { TileDto } from '@app/controllers/game/dto/tile.dto';
import { CoordinateDto } from '@app/controllers/game/dto/coordinate.dto';
import { TileType } from '@app/const/const-tile';

const mockTile1: TileDto = {
    tileType: TileType.Ground,
    tileUrl: 'some-url',
    itemType: 'item-type',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

const mockTile2: TileDto = {
    tileType: TileType.Water,
    tileUrl: 'another-url',
    itemType: undefined,
    tileCoord: { x: 1, y: 1 } as CoordinateDto,
};

export const mockGame1: GameMapServer = {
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
