import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';

import { ItemToPlaceDataService } from '@app/services/item-to-place-data/item-to-place-data.service';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Tile } from '@common/tile';

@Injectable({
    providedIn: 'root',
})
export class EditionPageItemGroupService {
    constructor(
        private itemService: ItemService,
        private itemToPlaceDataService: ItemToPlaceDataService,
    ) {}
    get numberSpawnPointToPlace(): number {
        return this.itemToPlaceDataService.numberSpawnPointToPlace;
    }
    get numberRandItemToPlace(): number {
        return this.itemToPlaceDataService.numberRandItemToPlace;
    }
    initialize(gameMap: GameMap): void {
        this.itemToPlaceDataService.initialize(gameMap);
        this.initiateNItemToPlace();
    }

    setCoord(coord: Coordinate) {
        this.itemToPlaceDataService.coord = coord;
    }
    setIsTileSelected(isTileSelected: boolean) {
        this.itemToPlaceDataService.isTileSelected = isTileSelected;
    }
    getTile(coord: Coordinate): Tile {
        return this.itemToPlaceDataService.gameMap.mapGrid[coord.x][coord.y];
    }
    addItemToTile(coord: Coordinate) {
        const tile = this.itemToPlaceDataService.gameMap.mapGrid[coord.x][coord.y];
        if (tile.tileType === TileType.Wall || tile.tileType === TileType.ClosedDoor || tile.tileType === TileType.OpenedDoor) {
            this.changeNItemPlaceable(this.itemToPlaceDataService.draggedItem, true);
        } else if (this.itemToPlaceDataService.draggedItem) {
            tile.itemType = this.itemToPlaceDataService.draggedItem;
        }
    }

    removeItemFromTile(coord: Coordinate) {
        const gameMap = this.itemToPlaceDataService.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        tile.itemType = undefined;
    }

    deleteItemFromTile(coord: Coordinate) {
        const gameMap = this.itemToPlaceDataService.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        const itemType = tile.itemType;
        if (itemType) {
            this.changeNItemPlaceable(itemType, true);
            this.removeItemFromTile(coord);
        }
    }

    dragCoordinates(coord: Coordinate) {
        const gameMap = this.itemToPlaceDataService.gameMap;
        const tile = gameMap.mapGrid[coord.x][coord.y];
        const itemType = tile.itemType;
        if (!itemType) {
            this.addItemToTile(coord);
            this.itemToPlaceDataService.draggedItem = '';
        } else {
            this.dragOnPastCoordinate();
        }
    }
    dragCoordinatesOutOfMap() {
        if (this.itemToPlaceDataService.draggedItem) {
            this.dragOnPastCoordinate();
        }
        this.itemToPlaceDataService.draggedItem = '';
    }
    dragOnPastCoordinate() {
        if (this.itemToPlaceDataService.coord.x === -1) {
            this.changeNItemPlaceable(this.itemToPlaceDataService.draggedItem, true);
            this.itemToPlaceDataService.draggedItem = '';
        } else {
            this.addItemToTile(this.itemToPlaceDataService.coord);
        }
    }

    dragItemFromItem(itemType: string) {
        document.body.style.cursor = 'grabbing';
        this.itemToPlaceDataService.draggedItem = itemType;
        this.itemToPlaceDataService.coord = { x: -1, y: -1 };
        this.changeNItemPlaceable(this.itemToPlaceDataService.draggedItem, false);
    }

    dragItemFromTile(coord: Coordinate) {
        if (!this.itemToPlaceDataService.isTileSelected) {
            document.body.style.cursor = 'grabbing';
            this.itemToPlaceDataService.draggedItem = this.getTile(coord).itemType || '';
            this.itemToPlaceDataService.coord = coord;
            this.removeItemFromTile(coord);
        }
    }

    initiateNItemToPlace() {
        this.itemToPlaceDataService.numberSpawnPointToPlace = this.itemService.getSpawnPointAndItemNumber(
            this.itemToPlaceDataService.gameMap.mapSize,
        );
        this.itemToPlaceDataService.numberRandItemToPlace = this.itemService.getSpawnPointAndItemNumber(this.itemToPlaceDataService.gameMap.mapSize);
        if (this.itemToPlaceDataService.gameMap._id) {
            for (const row of this.itemToPlaceDataService.gameMap.mapGrid) {
                for (const tile of row) {
                    if (tile.itemType) this.changeNItemPlaceable(tile.itemType, false);
                }
            }
        }
    }
    resetItemContainer() {
        for (const key in this.itemToPlaceDataService.itemList) {
            if (this.itemToPlaceDataService.itemList[key]) {
                this.itemToPlaceDataService.itemList[key].isActive = true;
            }
        }
        this.initiateNItemToPlace();
    }

    changeNItemPlaceable(itemType: string, isAdded: boolean) {
        if (itemType === ItemType.RandomItem) {
            this.itemToPlaceDataService.numberRandItemToPlace += isAdded ? 1 : -1;
            if (this.itemToPlaceDataService.numberRandItemToPlace !== 0 && !isAdded) {
                return;
            }
        } else if (itemType === ItemType.SpawnPoint) {
            this.itemToPlaceDataService.numberSpawnPointToPlace += isAdded ? 1 : -1;
            if (this.itemToPlaceDataService.numberSpawnPointToPlace !== 0 && !isAdded) {
                return;
            }
        }
        const item = this.itemToPlaceDataService.getItem(itemType);
        if (item) {
            item.isActive = isAdded;
        }
    }
    getDraggedItem(): string {
        return this.itemToPlaceDataService.draggedItem;
    }
}
