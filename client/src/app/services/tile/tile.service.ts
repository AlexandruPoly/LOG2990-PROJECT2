import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';
import { CLOSED_DOOR_URL, GROUND_URL, ICE_URL, OPENED_DOOR_URL, TileType, WALL_URL, WATER_URL } from 'src/const/const-tile';
import { ItemService } from '../item/item.service';
@Injectable({
    providedIn: 'root',
})
export class TileService {
    constructor(private itemService: ItemService) {}

    createTile(tileType: TileType, coord: Coordinate): Tile {
        const tile: Tile = {
            tileType,
            tileUrl: this.getTileUrl(tileType),
            tileCoord: coord,
        };
        return tile;
    }
    getTileUrl(tileType: TileType): string {
        switch (tileType) {
            case TileType.Ice:
                return ICE_URL;

            case TileType.Ground:
                return GROUND_URL;

            case TileType.Wall:
                return WALL_URL;

            case TileType.ClosedDoor:
                return CLOSED_DOOR_URL;

            case TileType.OpenedDoor:
                return OPENED_DOOR_URL;

            case TileType.Water:
                return WATER_URL;
        }
    }
    changeTileType(tile: Tile, tileType: TileType) {
        if (!tile.item) {
            if (tile.tileType === TileType.ClosedDoor && tileType === TileType.ClosedDoor) {
                tile.tileType = TileType.OpenedDoor;
                tile.tileUrl = this.getTileUrl(TileType.OpenedDoor);
            } else {
                tile.tileUrl = this.getTileUrl(tileType);
                tile.tileType = tileType;
            }
        } else {
            this.removeItemFromTile(tile);
        }
        return tile;
    }

    addItemToTile(tile: Tile, item: Item) {
        if (!tile.item) {
            switch (tile.tileType) {
                case TileType.Wall:
                    // TODO message d'erreur ?
                    break;
                case TileType.ClosedDoor:
                    // TODO message d'erreur ?
                    break;
                case TileType.OpenedDoor:
                    // TODO message d'erreur ?
                    break;
                default:
                    tile.item = item;
                    this.itemService.decreaseItemPlacable(item);
                    break;
            }
        }
        return tile;
    }

    removeItemFromTile(tile: Tile) {
        tile.item = undefined;
    }
}
