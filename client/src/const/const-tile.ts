export const ICE_URL = '/../assets/tiles/Ice2.png';
export const CLOSED_DOOR_URL = '/../assets/tiles/CLOSE_DOOR_v2.png';
export const OPENED_DOOR_URL = '/../assets/tiles/OPEN_DOOR_v2.png';
export const GROUND_URL = '/../assets/tiles/MOON_v1.png';
export const WATER_URL = '/../assets/tiles/WATER_v2.png';
export const WALL_URL = '/../assets/tiles/ROCKS_v1.png';
export const TILE_SIZE = 20;
export const ICE_MOVE_COST = 0;
export const GROUND_MOVE_COST = 1;
export const WATER_MOVE_COST = 2;
export const WALL_MOVE_COST = -1;
export enum TileType {
    Ground = GROUND_MOVE_COST,
    Water = WATER_MOVE_COST,
    Ice = ICE_MOVE_COST,
    Wall = WALL_MOVE_COST,
    ClosedDoor = -2,
    OpenedDoor = 3,
}
