import { Component, Input, OnInit } from '@angular/core';
import { ItemComponent } from '@app/components/item/item.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { Tile } from '@app/interfaces/tile';
import { DragService } from '@app/services/drag/drag.service';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';

@Component({
    selector: 'app-item-container',
    templateUrl: './item-container.component.html',
    standalone: true,
    styleUrls: ['./item-container.component.scss'],
    imports: [ItemComponent],
})
export class ItemContainerComponent implements OnInit {
    @Input() gameMap: GameMap;
    item1: Item = this.itemService.createItem(ItemType.Item1);
    item2: Item = this.itemService.createItem(ItemType.Item2);
    item3: Item = this.itemService.createItem(ItemType.Item3);
    item4: Item = this.itemService.createItem(ItemType.Item4);
    item5: Item = this.itemService.createItem(ItemType.Item5);
    item6: Item = this.itemService.createItem(ItemType.Item6);
    randItem: Item = this.itemService.createItem(ItemType.RandItem);
    spawnItem: Item = this.itemService.createItem(ItemType.SpawnItem);
    numberSpawnPointToPlace: number;
    numberRandItemToPlace: number;
    itemList: Item[] = [this.item1, this.item2, this.item3, this.item4, this.item5, this.item6, this.randItem, this.spawnItem];
    draggedItem: Item | null = null;
    constructor(
        private itemService: ItemService,
        private dragService: DragService,
    ) {}
    ngOnInit(): void {
        this.numberSpawnPointToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize));
        this.numberRandItemToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize));
        if (this.gameMap._id) {
            this.checkItemsOnMap(this.gameMap.mapGrid);
        }
    }
    checkItemsOnMap(mapGrid: Tile[][]) {
        for (const row of mapGrid) {
            for (const tile of row) {
                if (tile.itemType) this.decreaseNbItemPlacable(tile.itemType);
            }
        }
    }
    onDragStart(item: Item): void {
        this.draggedItem = item;
    }
    // Methodes pour le drag and drop des items
    onDragEnd(): void {
        this.draggedItem = null;
    }
    getLabelItem(numberPlaced: number): string {
        if (numberPlaced === 0) {
            return '';
        } else {
            return numberPlaced.toString();
        }
    }
    addItemToMap(coord: Coordinate) {
        if (this.draggedItem) {
            this.decreaseNbItemPlacable(this.draggedItem.itemType);
            this.dragService.addItemToTile(coord);
        }
    }
    increaseNbItemPlacable(itemType: string) {
        switch (itemType) {
            case ItemType.Item1:
                this.item1.isActive = true;
                break;
            case ItemType.Item2:
                this.item2.isActive = true;
                break;
            case ItemType.Item3:
                this.item3.isActive = true;
                break;
            case ItemType.Item5:
                this.item5.isActive = true;
                break;
            case ItemType.Item6:
                this.item6.isActive = true;
                break;
            case ItemType.RandItem:
                this.numberRandItemToPlace++;
                if (this.numberRandItemToPlace === 1) this.randItem.isActive = true;
                break;
            case ItemType.SpawnItem:
                this.numberSpawnPointToPlace++;
                if (this.numberSpawnPointToPlace === 1) this.spawnItem.isActive = true;
                break;
        }
    }
    decreaseNbItemPlacable(itemType: string) {
        console.log(itemType);
        switch (itemType) {
            case ItemType.Item1:
                this.item1.isActive = false;
                break;
            case ItemType.Item2:
                this.item2.isActive = false;
                break;
            case ItemType.Item3:
                this.item3.isActive = false;
                break;
            case ItemType.Item4:
                this.item4.isActive = false;
                break;
            case ItemType.Item5:
                this.item5.isActive = false;
                break;
            case ItemType.Item6:
                this.item6.isActive = false;
                break;
            case ItemType.RandItem:
                this.numberRandItemToPlace--;
                if (this.numberRandItemToPlace === 0) this.randItem.isActive = false;
                break;
            case ItemType.SpawnItem:
                this.numberSpawnPointToPlace--;
                if (this.numberSpawnPointToPlace === 0) this.spawnItem.isActive = false;
                break;
            default:
        }
    }
}
