import { Injectable } from '@angular/core';
import { ItemContainerData } from '@app/classes/item-container-data';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class EditionPageItemGroupService {
    itemContainerData: ItemContainerData;
    isDraggedCalled: boolean = false;
    constructor(private itemService: ItemService) {}

    setCoord(coord: Coordinate) {
        this.itemContainerData.coord = coord;
    }

    addItemToTile(coord: Coordinate) {
        const tile = this.itemContainerData.gameMap.mapGrid[coord.x][coord.y];
        if (tile.tileType === TileType.Wall || tile.tileType === TileType.ClosedDoor || tile.tileType === TileType.OpenedDoor) {
            this.increaseNbItemPlacable(this.itemContainerData.draggedItem);
        } else if (this.itemContainerData.draggedItem) {
            tile.itemType = this.itemContainerData.draggedItem;
        }
    }

    removeItemFromTile(coord: Coordinate) {
        if (coord === null) {
            return;
        }
        const gameMap = this.itemContainerData.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        tile.itemType = undefined;
    }

    deleteItemFromTile(coord: Coordinate) {
        const gameMap = this.itemContainerData.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        const itemType = tile.itemType;
        if (itemType) {
            this.increaseNbItemPlacable(itemType);
            this.removeItemFromTile(coord);
        }
    }

    dragCoordinates(coord: Coordinate | null = null) {
        if (coord === null) {
            this.dragOnPastCoordinate();
            return;
        }
        this.isDraggedCalled = true;
        const gameMap = this.itemContainerData.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        const itemType = tile.itemType;
        if (!itemType) {
            this.addItemToTile(coord);
            this.itemContainerData.draggedItem = '';
        } else {
            this.dragOnPastCoordinate();
        }
    }
    dragCoordinatesOutOfMap() {
        if (!this.isDraggedCalled) {
            this.dragOnPastCoordinate();
        }
        this.isDraggedCalled = false;
    }
    dragOnPastCoordinate() {
        if (this.itemContainerData.coord.x === -1) {
            this.increaseNbItemPlacable(this.itemContainerData.draggedItem);
        } else {
            this.addItemToTile(this.itemContainerData.coord);
        }
    }

    dragItemFromItem(itemType: string) {
        this.itemContainerData.draggedItem = itemType;
        this.itemContainerData.coord = { x: -1, y: -1 };
        this.decreaseNbItemPlacable(this.itemContainerData.draggedItem);
    }

    dragItemFromTile(itemType: string, coord: Coordinate) {
        if (!this.itemContainerData.isTileSelected) {
            this.itemContainerData.draggedItem = itemType;
            this.itemContainerData.coord = coord;
            this.removeItemFromTile(coord);
        }
    }

    initiateContainerValue(mapGrid: Tile[][]) {
        this.itemContainerData.numberSpawnPointToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.itemContainerData.gameMap.mapSize));
        this.itemContainerData.numberRandItemToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.itemContainerData.gameMap.mapSize));
        if (this.itemContainerData.gameMap._id) {
            for (const row of mapGrid) {
                for (const tile of row) {
                    if (tile.itemType) this.decreaseNbItemPlacable(tile.itemType);
                }
            }
        }
    }
    resetItemContainer(mapGrid: Tile[][]) {
        this.itemContainerData.itemList.forEach((item) => {
            item.isActive = true;
        });
        this.initiateContainerValue(mapGrid);
    }

    increaseNbItemPlacable(itemType: string) {
        switch (itemType) {
            case ItemType.LightSaber:
                this.itemContainerData.lightSaber.isActive = true;
                break;
            case ItemType.Helmet:
                this.itemContainerData.helmet.isActive = true;
                break;
            case ItemType.Portal:
                this.itemContainerData.portal.isActive = true;
                break;
            case ItemType.RayGun:
                this.itemContainerData.rayGun.isActive = true;
                break;
            case ItemType.JetPack:
                this.itemContainerData.jetPack.isActive = true;
                break;
            case ItemType.Shoes:
                this.itemContainerData.shoes.isActive = true;
                break;
            case ItemType.RandomItem:
                this.itemContainerData.numberRandItemToPlace++;
                if (this.itemContainerData.numberRandItemToPlace === 1) this.itemContainerData.randomItem.isActive = true;
                break;
            case ItemType.SpawnPoint:
                this.itemContainerData.numberSpawnPointToPlace++;
                if (this.itemContainerData.numberSpawnPointToPlace === 1) this.itemContainerData.spawnPoint.isActive = true;
                break;
        }
    }
    decreaseNbItemPlacable(itemType: string) {
        switch (itemType) {
            case ItemType.LightSaber:
                this.itemContainerData.lightSaber.isActive = false;
                break;
            case ItemType.Helmet:
                this.itemContainerData.helmet.isActive = false;
                break;
            case ItemType.Portal:
                this.itemContainerData.portal.isActive = false;
                break;
            case ItemType.RayGun:
                this.itemContainerData.rayGun.isActive = false;
                break;
            case ItemType.JetPack:
                this.itemContainerData.jetPack.isActive = false;
                break;
            case ItemType.Shoes:
                this.itemContainerData.shoes.isActive = false;
                break;
            case ItemType.RandomItem:
                this.itemContainerData.numberRandItemToPlace--;
                if (this.itemContainerData.numberRandItemToPlace === 0) this.itemContainerData.randomItem.isActive = false;
                break;
            case ItemType.SpawnPoint:
                this.itemContainerData.numberSpawnPointToPlace--;
                if (this.itemContainerData.numberSpawnPointToPlace === 0) this.itemContainerData.spawnPoint.isActive = false;
                break;
        }
    }
}
