export const ICE_URL = 'assets/tiles/ICE.png';
export const CLOSED_DOOR_URL = 'assets/tiles/CLOSED_DOOR.png';
export const OPENED_DOOR_URL = 'assets/tiles/OPENED_DOOR.png';
export const GROUND_URL = 'assets/tiles/MOON.png';
export const WATER_URL = 'assets/tiles/WATER.png';
export const WALL_URL = 'assets/tiles/ROCKS.png';
export const TILE_SIZE = 20;
export enum TileType {
    Ground = 0,
    Water = 1,
    Ice = 2,
    Wall = -1,
    ClosedDoor = -2,
    OpenedDoor = 3,
}
