import { Injectable } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { MAP_BIG_SIZE, MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SIZE, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT } from 'src/const/const-game-map';
import { ItemType } from 'src/const/const-items';
import { DragService } from '../drag/drag.service';

@Injectable({
    providedIn: 'root',
})
export class ItemService {
    constructor(private dragService: DragService) {}
    createItem(itemType: ItemType): Item {
        const item: Item = {
            itemType,
            isActive: true,
        };
        return item;
    }

    getSpawnPointAndItemNumber(mapSize: number): number {
        if (mapSize === MAP_BIG_SIZE) {
            return MAP_BIG_SPAWN_POINT;
        } else if (mapSize === MAP_MEDIUM_SIZE) {
            return MAP_MEDIUM_SPAWN_POINT;
        } else {
            return MAP_SMALL_SPAWN_POINT;
        }
    }

    dragItem(item: Item) {
        this.dragService.itemDragged = item.itemType;
        //this.Service
    }

    itemPlacable(item: Item) {
        item.isActive = true;
        return item;
    }

    itemNotPlacable(item: Item) {
        item.isActive = false;
        return item;
    }
}
