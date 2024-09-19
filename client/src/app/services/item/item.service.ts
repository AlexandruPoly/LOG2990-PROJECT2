import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import {
    ITEM1_ACTIVE_URL,
    ITEM1_DISABLED_URL,
    ITEM2_ACTIVE_URL,
    ITEM2_DISABLED_URL,
    ITEM3_ACTIVE_URL,
    ITEM3_DISABLED_URL,
    ITEM4_ACTIVE_URL,
    ITEM4_DISABLED_URL,
    ITEM5_ACTIVE_URL,
    ITEM5_DISABLED_URL,
    ITEM6_ACTIVE_URL,
    ITEM6_DISABLED_URL,
    ItemType,
    RANDOM_ITEM_ACTIVE_URL,
    RANDOM_ITEM_DISABLED_URL,
    SPAWN_ACTIVE_URL,
    SPAWN_DISABLED_URL,
} from 'src/const/const-items';

export class ItemService {
    createItem(itemType: ItemType): Item {
        const item: Item = {
            itemType,
            itemUrl: this.getItemUrl(itemType),
            itemCoord: { x: -1, y: -1 } as Coordinate,
            isActive: true,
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
    changeItemType(item: Item) {
        switch (item.itemType) {
            case ItemType.Item1:
                item.itemType = ItemType.Item1Disabled;
                item.itemUrl = ITEM1_DISABLED_URL;
                break;
            case ItemType.Item1Disabled:
                item.itemType = ItemType.Item1;
                item.itemUrl = ITEM1_ACTIVE_URL;
                break;
            case ItemType.Item2:
                item.itemType = ItemType.Item2Disabled;
                item.itemUrl = ITEM2_DISABLED_URL;
                break;
            case ItemType.Item2Disabled:
                item.itemType = ItemType.Item2;
                item.itemUrl = ITEM2_ACTIVE_URL;
                break;
            case ItemType.Item3:
                item.itemType = ItemType.Item3Disabled;
                item.itemUrl = ITEM3_DISABLED_URL;
                break;
            case ItemType.Item3Disabled:
                item.itemType = ItemType.Item3;
                item.itemUrl = ITEM3_ACTIVE_URL;
                break;
            case ItemType.Item4:
                item.itemType = ItemType.Item4Disabled;
                item.itemUrl = ITEM4_DISABLED_URL;
                break;
            case ItemType.Item4Disabled:
                item.itemType = ItemType.Item4;
                item.itemUrl = ITEM4_ACTIVE_URL;
                break;
            case ItemType.Item5:
                item.itemType = ItemType.Item5Disabled;
                item.itemUrl = ITEM5_DISABLED_URL;
                break;
            case ItemType.Item5Disabled:
                item.itemType = ItemType.Item5;
                item.itemUrl = ITEM5_ACTIVE_URL;
                break;
            case ItemType.Item6:
                item.itemType = ItemType.Item6Disabled;
                item.itemUrl = ITEM6_DISABLED_URL;
                break;
            case ItemType.Item6Disabled:
                item.itemType = ItemType.Item6;
                item.itemUrl = ITEM6_ACTIVE_URL;
                break;
            case ItemType.RandItem:
                item.itemType = ItemType.RandItemDisabled;
                item.itemUrl = RANDOM_ITEM_DISABLED_URL;
                break;
            case ItemType.RandItemDisabled:
                item.itemType = ItemType.RandItem;
                item.itemUrl = RANDOM_ITEM_ACTIVE_URL;
                break;
            case ItemType.SpawnItem:
                item.itemType = ItemType.SpawnItemDisabled;
                item.itemUrl = SPAWN_DISABLED_URL;
                break;
            case ItemType.SpawnItemDisabled:
                item.itemType = ItemType.SpawnItem;
                item.itemUrl = SPAWN_ACTIVE_URL;
                break;
        }
    }
}
