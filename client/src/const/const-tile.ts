export const ICE_URL = '/../assets/Ice.png';
export const CLOSED_DOOR_URL = '/../assets/Astronaut_v1.png';
export const OPENED_DOOR_URL = '0;';
export const GROUND_URL = '/../assets/Astronaut_v1.png';
export const WATER_URL = '0;';
export const WALL_URL = '0;';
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
    ClosedDoor = WALL_MOVE_COST,
    OpenedDoor = GROUND_MOVE_COST,
}
