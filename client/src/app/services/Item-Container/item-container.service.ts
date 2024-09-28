import { Injectable } from '@angular/core';
import { ItemContainerData } from '@app/classes/item-container-data';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';
import { ItemService } from '@app/services/item/item.service';
import { TileService } from '@app/services/tile/tile.service';
import { ItemType } from 'src/const/const-items';

@Injectable({
    providedIn: 'root',
})
export class ItemContainerService {
    itemContainerData: ItemContainerData;
    constructor(
        private itemService: ItemService,
        private tileService: TileService,
    ) {}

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
    onDragStart(item: Item): void {
        this.itemContainerData.draggedItem = item;
    }
    // Methodes pour le drag and drop des items
    onDragEnd(): void {
        this.itemContainerData.draggedItem = null;
    }

    addItemToMap(coord: Coordinate) {
        if (this.itemContainerData.draggedItem) {
            this.decreaseNbItemPlacable(
                this.tileService.addItemToTile(this.itemContainerData.gameMap.mapGrid[coord.x][coord.y], this.itemContainerData.draggedItem),
            );
        }
    }
    increaseNbItemPlacable(itemType: string, tile: Tile) {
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
        this.tileService.removeItemFromTile(tile);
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
            default:
        }
    }
}
