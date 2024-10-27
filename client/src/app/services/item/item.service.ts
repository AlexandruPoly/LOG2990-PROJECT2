import { Injectable } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { MapSize, NbPlayers } from 'src/const/const-game-map';
import { ItemType } from 'src/const/const-items';

@Injectable({
    providedIn: 'root',
})
export class ItemService {
    createItem(itemType: ItemType): Item {
        const item: Item = {
            itemType,
            isActive: true,
        };
        return item;
    }

    getSpawnPointAndItemNumber(mapSize: number): number {
        if (mapSize === MapSize.BigSizeMap) {
            return NbPlayers.BigSizeMap;
        } else if (mapSize === MapSize.MediumSizeMap) {
            return NbPlayers.MediumSizeMap;
        } else {
            return NbPlayers.SmallSizeMap;
        }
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
