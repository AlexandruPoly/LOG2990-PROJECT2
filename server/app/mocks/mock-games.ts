import { CoordinateDto } from '@app/controllers/game/dto/coordinate.dto';
import { TileDto } from '@app/controllers/game/dto/tile.dto';
import { GameData } from '@app/interfaces/game-data';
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
    totalTileExplored: [],
    totalDoorChanged: [],
    totalDoor: 0,
    flagPickedUpBy: [],
    totalItem: 0,
};
export const MOCK_TILE_1: TileDto = {
    tileType: TileType.Ground,
    tileUrl: 'some-url',
    itemType: 'item-type',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

export const MOCK_TILE_2: TileDto = {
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

export const RANDOM_ITEM_TILE: TileDto = {
    tileType: TileType.Ground,
    tileUrl: 'some-url',
    itemType: ItemType.RandomItem,
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

export const OPEN_DOOR: TileDto = {
    tileType: TileType.OpenedDoor,
    tileUrl: OPENED_DOOR_URL,
    itemType: '',
    tileCoord: { x: 0, y: 0 } as CoordinateDto,
};

export const MOCK_TILE_WALL: TileDto = {
    tileType: TileType.Wall,
    tileUrl: 'another-url',
    itemType: undefined,
    tileCoord: { x: 1, y: 1 } as CoordinateDto,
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

export const MOCK_GAME_MAP_RANDOM_ITEMS: GameMap = {
    _id: '144',
    mapSize: 2,
    mapGrid: [
        [RANDOM_ITEM_TILE, RANDOM_ITEM_TILE],
        [RANDOM_ITEM_TILE, RANDOM_ITEM_TILE],
    ],
    mapName: 'Game R',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'Allo aa',
    lastModified: '2023-09-22',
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

export const MOCK_GAME_MAP_4: GameMap = {
    _id: '4',
    mapSize: 2,
    mapGrid: [
        [CLOSED_DOOR, CLOSED_DOOR],
        [CLOSED_DOOR, CLOSED_DOOR],
    ],
    mapName: 'Game 4',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'dd',
    lastModified: '2023-03-23',
};

export const MOCK_GAME_MAP_5: GameMap = {
    _id: '5',
    mapSize: 5,
    mapGrid: [
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
        [CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR, CLOSED_DOOR],
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
        [MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1, MOCK_TILE_1],
    ],
    mapName: 'Game 5',
    gameMode: 'Classic',
    mapImage: null,
    isVisible: true,
    mapComment: 'BigMap',
    lastModified: '2020-03-23',
};

export const MOCK_GAME_DATA_1: GameData = {
    gameMap: MOCK_GAME_MAP_1,
    playerList: MOCK_CHARACTER_LIST,
    playerAttacker: undefined,
    playerDefender: undefined,
    exitedPlayers: [],
    activePlayerIndex: 1,
    isDebugEnabled: false,
    isPostGame: false,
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
