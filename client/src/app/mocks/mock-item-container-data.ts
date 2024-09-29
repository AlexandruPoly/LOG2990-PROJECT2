import { ItemContainerData } from '@app/classes/item-container-data';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
import { mockGame3 } from './mock-games';

export const ITEM_CONTAINER_DATA: ItemContainerData = new ItemContainerData(new ItemService());
const itemService = new ItemService();

export const MOCK_ITEM_CONTAINER_DATA = {
    gameMap: mockGame3,
    item1: itemService.createItem(ItemType.Item1),
    item2: itemService.createItem(ItemType.Item2),
    item3: itemService.createItem(ItemType.Item3),
    item4: itemService.createItem(ItemType.Item4),
    item5: itemService.createItem(ItemType.Item5),
    item6: itemService.createItem(ItemType.Item6),
    randItem: itemService.createItem(ItemType.RandItem),
    spawnItem: itemService.createItem(ItemType.SpawnItem),
    numberSpawnPointToPlace: 0,
    numberRandItemToPlace: 0,
    itemList: [
        itemService.createItem(ItemType.Item1),
        itemService.createItem(ItemType.Item2),
        itemService.createItem(ItemType.Item3),
        itemService.createItem(ItemType.Item4),
        itemService.createItem(ItemType.Item5),
        itemService.createItem(ItemType.Item6),
        itemService.createItem(ItemType.RandItem),
        itemService.createItem(ItemType.SpawnItem),
    ],
    draggedItem: '',
    isTileSelected: false,
    coord: { x: -1, y: -1 },
};
