import { Injectable } from '@angular/core';
import { Item } from '@app/interfaces/item';
import {
    ITEM1_ACTIVE_URL,
    ITEM2_ACTIVE_URL,
    ITEM3_ACTIVE_URL,
    ITEM4_ACTIVE_URL,
    ITEM5_ACTIVE_URL,
    ITEM6_ACTIVE_URL,
    ItemType,
    RANDOM_ITEM_ACTIVE_URL,
    SPAWN_ACTIVE_URL,
} from 'src/const/const-items';

@Injectable({
    providedIn: 'root',
})
export class ItemService {
    createItem(itemType: ItemType, nbPlacable: number): Item {
        const item: Item = {
            itemType,
            itemUrl: this.getItemUrl(itemType),
            isActive: true,
            nbPlacable: nbPlacable,
        };
        return item;
    }
    getItemUrl(itemType: ItemType): string {
        switch (itemType) {
            case ItemType.Item1:
                return ITEM1_ACTIVE_URL;

            case ItemType.Item2:
                return ITEM2_ACTIVE_URL;

            case ItemType.Item3:
                return ITEM3_ACTIVE_URL;

            case ItemType.Item4:
                return ITEM4_ACTIVE_URL;

            case ItemType.Item5:
                return ITEM5_ACTIVE_URL;

            case ItemType.Item6:
                return ITEM6_ACTIVE_URL;

            case ItemType.RandItem:
                return RANDOM_ITEM_ACTIVE_URL;

            case ItemType.SpawnItem:
                return SPAWN_ACTIVE_URL;

            default:
                return 'error';
        }
    }

    changeItemState(item: Item) {
        item.isActive = !item.isActive;
        return item;
    }

    increaseItemPlacable(item: Item) {
        item.nbPlacable++;
        console.log(item.nbPlacable + 'service');
        return item;
    }

    decreaseItemPlacable(item: Item) {
        item.nbPlacable--;
        return item;
    }
}
