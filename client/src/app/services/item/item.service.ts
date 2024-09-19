import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';
import { ITEM1_URL, ITEM2_URL, ITEM3_URL, ITEM4_URL, ITEM5_URL, ITEM6_URL, ItemType, RANDOM_ITEM_URL } from 'src/const/const-items';

export class ItemService {
    createItem(itemType: ItemType): Item {
        const item: Item = {
            itemType,
            itemUrl: this.getItemUrl(itemType),
            itemCoord: { x: -1, y: -1 } as Coordinate,
        };
        return item;
    }
    getItemUrl(itemType: ItemType): string {
        switch (itemType) {
            case ItemType.item1:
                return ITEM1_URL;

            case ItemType.item2:
                return ITEM2_URL;

            case ItemType.item3:
                return ITEM3_URL;

            case ItemType.item4:
                return ITEM4_URL;

            case ItemType.item5:
                return ITEM5_URL;

            case ItemType.item6:
                return ITEM6_URL;
            default:
                return RANDOM_ITEM_URL;
        }
    }
}
