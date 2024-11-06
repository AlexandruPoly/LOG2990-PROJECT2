import { CoordinateDto } from '@app/controllers/game/dto/coordinate.dto';
import { TileDto } from '@app/controllers/game/dto/tile.dto';
import { GameMap } from '@app/interfaces/game-map';
import { CLOSED_DOOR_URL, OPENED_DOOR_URL, TileType } from '@common/const-tile';

export const MIN_DICE_D4 = 1;
export const MAX_DICE_D4 = 4;
export const MIN_DICE_D6 = 1;
export const MAX_DICE_D6 = 6;

export const MOCK_TILE_1: TileDto = {
    tileType: TileType.Ground,
    tileUrl: 'some-url',
    itemType: 'item-type',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

const MOCK_TILE_2: TileDto = {
    tileType: TileType.Water,
    tileUrl: 'another-url',
    itemType: undefined,
    tileCoord: { x: 1, y: 1 } as CoordinateDto,
};

export const MOCK_TILE_3: TileDto = {
    tileType: TileType.Ice,
    tileUrl: 'another-url',
    itemType: undefined,
    tileCoord: { x: 1, y: 1 } as CoordinateDto,
};

export const CLOSED_DOOR: TileDto = {
    tileType: TileType.ClosedDoor,
    tileUrl: CLOSED_DOOR_URL,
    itemType: '',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

export const OPEN_DOOR: TileDto = {
    tileType: TileType.OpenedDoor,
    tileUrl: OPENED_DOOR_URL,
    itemType: '',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

export const MOCK_GAME_1: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [
        [MOCK_TILE_1, MOCK_TILE_2],
        [MOCK_TILE_2, MOCK_TILE_1],
    ],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '2023-09-23',
};
export const MOCK_GAME_2: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [
        [MOCK_TILE_3, MOCK_TILE_3],
        [MOCK_TILE_3, MOCK_TILE_3],
    ],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '2023-09-23',
};
