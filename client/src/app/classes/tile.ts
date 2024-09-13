import { CLOSED_DOOR_URL, GROUND_URL, ICE_URL, OPENED_DOOR_URL, TileType, WALL_URL, WATER_URL } from 'src/const/const-tile';

export class Tile {
    tileSize: number;
    tileType: TileType;
    tileUrl: string;
    constructor() {
        this.tileType = TileType.Ground;
        this.tileUrl = GROUND_URL;
    }
    changeTile(tileType: TileType) {
        switch (tileType) {
            case TileType.Ice:
                this.tileUrl = ICE_URL;
                break;
            case TileType.Ground:
                this.tileUrl = GROUND_URL;
                break;
            case TileType.Wall:
                this.tileUrl = WALL_URL;
                break;
            case TileType.ClosedDoor:
                if (this.tileType === TileType.ClosedDoor) {
                    this.tileType = TileType.OpenedDoor;
                    this.tileUrl = OPENED_DOOR_URL;
                    return;
                }
                this.tileUrl = CLOSED_DOOR_URL;
                break;
            case TileType.OpenedDoor:
                this.tileUrl = OPENED_DOOR_URL;
                break;
            case TileType.Water:
                this.tileUrl = WATER_URL;
                break;
        }
        this.tileType = tileType;
    }
}
