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
export class ItemContainerService {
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
        this.itemContainerData.gameMap.mapGrid[coord.x][coord.y].itemType = undefined;
    }

    deleteItemFromTile(coord: Coordinate) {
        const itemType = this.itemContainerData.gameMap.mapGrid[coord.x][coord.y].itemType;
        if (itemType) {
            this.increaseNbItemPlacable(itemType);
            this.removeItemFromTile(coord);
        }
    }

    dragCoordinates(coord: Coordinate | null = null) {
        this.isDraggedCalled = true;
        if (coord && !this.itemContainerData.gameMap.mapGrid[coord.x][coord.y].itemType) {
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
            case ItemType.Item1:
                this.itemContainerData.item1.isActive = true;
                break;
            case ItemType.Item2:
                this.itemContainerData.item2.isActive = true;
                break;
            case ItemType.Item3:
                this.itemContainerData.item3.isActive = true;
                break;
            case ItemType.Item4:
                this.itemContainerData.item4.isActive = true;
                break;
            case ItemType.Item5:
                this.itemContainerData.item5.isActive = true;
                break;
            case ItemType.Item6:
                this.itemContainerData.item6.isActive = true;
                break;
            case ItemType.RandItem:
                this.itemContainerData.numberRandItemToPlace++;
                if (this.itemContainerData.numberRandItemToPlace === 1) this.itemContainerData.randItem.isActive = true;
                break;
            case ItemType.SpawnItem:
                this.itemContainerData.numberSpawnPointToPlace++;
                if (this.itemContainerData.numberSpawnPointToPlace === 1) this.itemContainerData.spawnItem.isActive = true;
                break;
        }
    }
    decreaseNbItemPlacable(itemType: string) {
        switch (itemType) {
            case ItemType.Item1:
                this.itemContainerData.item1.isActive = false;
                break;
            case ItemType.Item2:
                this.itemContainerData.item2.isActive = false;
                break;
            case ItemType.Item3:
                this.itemContainerData.item3.isActive = false;
                break;
            case ItemType.Item4:
                this.itemContainerData.item4.isActive = false;
                break;
            case ItemType.Item5:
                this.itemContainerData.item5.isActive = false;
                break;
            case ItemType.Item6:
                this.itemContainerData.item6.isActive = false;
                break;
            case ItemType.RandItem:
                this.itemContainerData.numberRandItemToPlace--;
                if (this.itemContainerData.numberRandItemToPlace === 0) this.itemContainerData.randItem.isActive = false;
                break;
            case ItemType.SpawnItem:
                this.itemContainerData.numberSpawnPointToPlace--;
                if (this.itemContainerData.numberSpawnPointToPlace === 0) this.itemContainerData.spawnItem.isActive = false;
                break;
        }
    }
}
