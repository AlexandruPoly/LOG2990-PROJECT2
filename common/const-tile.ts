export const ICE_MOVE_COST = 0;
export const GROUND_MOVE_COST = 1;
export const WATER_MOVE_COST = 2;
export const WALL_MOVE_COST = -1;

export const ICE_URL = 'assets/tiles/ICE.png';
export const CLOSED_DOOR_URL = 'assets/tiles/CLOSED_DOOR.png';
export const OPENED_DOOR_URL = 'assets/tiles/OPENED_DOOR.png';
export const GROUND_URL = 'assets/tiles/MOON.png';
export const WATER_URL = 'assets/tiles/WATER.png';
export const WALL_URL = 'assets/tiles/ROCKS.png';

export const TILE_SIZE = 20;

export const PORT_NUMBER = 3000;
export enum TileType {
    Ground = GROUND_MOVE_COST,
    Water = WATER_MOVE_COST,
    Ice = ICE_MOVE_COST,
    Wall = WALL_MOVE_COST,
    default = GROUND_MOVE_COST, 
    ClosedDoor = -2,
    OpenedDoor = 3,
}
