export const ICE_MOVE_COST = 0;
export const GROUND_MOVE_COST = 1;
export const WATER_MOVE_COST = 2;
export const WALL_MOVE_COST = -1;
export const PORT_NUMBER = 3000;
export enum TileType {
    Ground = GROUND_MOVE_COST,
    Water = WATER_MOVE_COST,
    Ice = ICE_MOVE_COST,
    Wall = WALL_MOVE_COST,
    ClosedDoor = -2,
    OpenedDoor = 3,
}
