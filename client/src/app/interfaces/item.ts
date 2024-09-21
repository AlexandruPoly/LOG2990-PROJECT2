import { ItemType } from 'src/const/const-items';

export interface Item {
    itemType: ItemType;
    itemUrl: string;
    isActive: boolean;
}
