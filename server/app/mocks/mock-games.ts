import { CoordinateDto } from '@app/controllers/game/dto/coordinate.dto';
import { TileDto } from '@app/controllers/game/dto/tile.dto';
import { GameMap } from '@app/interfaces/game-map';
import { ItemType } from '@common/const-items';
import { CLOSED_DOOR_URL, OPENED_DOOR_URL, TileType } from '@common/const-tile';
import { GameStats } from '@common/game-stats';
import { MOCK_CHARACTER_LIST } from './mock-character';

export const MIN_DICE_D4 = 1;
export const MAX_DICE_D4 = 4;
export const MIN_DICE_D6 = 1;
export const MAX_DICE_D6 = 6;
export const EMPTY_GAME_STATS: GameStats = {
    totalTile: 0,
    totalTileExplored: new Set<string>([]),
    totalDoorChanged: new Set<string>([]),
    totalDoor: 0,
    FlagPickedUpBy: new Set<string>([]),
    totalItem: 0,
};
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
export const MOCK_TILE_SPAWN_POINT: TileDto = {
    tileType: TileType.Ice,
    tileUrl: 'another-url',
    itemType: ItemType.SpawnPoint,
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

export const MOCK_GAME_MAP_1: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [
        [MOCK_TILE_1, MOCK_TILE_3],
        [MOCK_TILE_3, MOCK_TILE_2],
    ],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '2023-09-23',
};
export const MOCK_GAME_MAP_2: GameMap = {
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
export const MOCK_GAME_MAP_3: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [
        [MOCK_TILE_3, MOCK_TILE_SPAWN_POINT],
        [MOCK_TILE_SPAWN_POINT, MOCK_TILE_3],
    ],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo',
    lastModified: '2023-09-23',
};

export const MOCK_GAME_DATA_1 = {
    gameMap: MOCK_GAME_MAP_1,
    playerList: MOCK_CHARACTER_LIST,
    playerAttacker: null,
    playerDefender: null,
    exitedPlayers: [],
    turnCounter: 0,
    activePlayerIndex: 1,
    gameStats: EMPTY_GAME_STATS,
};
export const MOCK_MAP_GRID_FULL_INVALID_TILE = [
    [CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR],
    [CLOSED_DOOR, MOCK_TILE_2, CLOSED_DOOR],
    [CLOSED_DOOR, CLOSED_DOOR, MOCK_TILE_2],
];
export const MOCK_MAP_GRID_FULL_VALID_TILE = Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => MOCK_TILE_1));

export const MOCK_REACHABLE_TILE_INFO = {
    coordinate: { x: 1, y: 0 },
    cost: 1,
    path: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
    ],
};
