import { ItemContainerData } from '@app/classes/item-container-data';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
import { mockGame3 } from './mock-games';

export const ITEM_CONTAINER_DATA: ItemContainerData = new ItemContainerData(new ItemService());
const itemService = new ItemService();

export const MOCK_ITEM_CONTAINER_DATA = {
    gameMap: mockGame3,
    item1: itemService.createItem(ItemType.Lightsaber),
    item2: itemService.createItem(ItemType.Helmet),
    item3: itemService.createItem(ItemType.Portal),
    item4: itemService.createItem(ItemType.RayGun),
    item5: itemService.createItem(ItemType.Jetpack),
    item6: itemService.createItem(ItemType.Shoes),
    randItem: itemService.createItem(ItemType.RandomItem),
    spawnItem: itemService.createItem(ItemType.SpawnPoint),
    numberSpawnPointToPlace: 0,
    numberRandItemToPlace: 0,
    itemList: [
        itemService.createItem(ItemType.Lightsaber),
        itemService.createItem(ItemType.Helmet),
        itemService.createItem(ItemType.Portal),
        itemService.createItem(ItemType.RayGun),
        itemService.createItem(ItemType.Jetpack),
        itemService.createItem(ItemType.Shoes),
        itemService.createItem(ItemType.RandomItem),
        itemService.createItem(ItemType.SpawnPoint),
    ],
    draggedItem: '',
    isTileSelected: false,
    coord: { x: -1, y: -1 },
};
