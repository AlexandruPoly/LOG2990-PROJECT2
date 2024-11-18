import { ItemToPlaceDataService } from '@app/services/item-to-place-data/item-to-place-data.service';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from '@common/const-items';
import { MOCK_GAME_3 } from './mock-games';

export const ITEM_CONTAINER_DATA: ItemToPlaceDataService = new ItemToPlaceDataService(new ItemService());
const itemService = new ItemService();

export const MOCK_ITEM_CONTAINER_DATA = {
    gameMap: MOCK_GAME_3,
    item1: itemService.createItem(ItemType.LightSaber),
    item2: itemService.createItem(ItemType.Helmet),
    item3: itemService.createItem(ItemType.HoverBoard),
    item4: itemService.createItem(ItemType.RayGun),
    item5: itemService.createItem(ItemType.JetPack),
    item6: itemService.createItem(ItemType.IceSkates),
    randItem: itemService.createItem(ItemType.RandomItem),
    spawnItem: itemService.createItem(ItemType.SpawnPoint),
    numberSpawnPointToPlace: 0,
    numberRandItemToPlace: 0,
    itemList: {
        [ItemType.LightSaber]: itemService.createItem(ItemType.LightSaber),
        [ItemType.Helmet]: itemService.createItem(ItemType.Helmet),
        [ItemType.HoverBoard]: itemService.createItem(ItemType.HoverBoard),
        [ItemType.RayGun]: itemService.createItem(ItemType.RayGun),
        [ItemType.JetPack]: itemService.createItem(ItemType.JetPack),
        [ItemType.IceSkates]: itemService.createItem(ItemType.IceSkates),
        [ItemType.RandomItem]: itemService.createItem(ItemType.RandomItem),
        [ItemType.SpawnPoint]: itemService.createItem(ItemType.SpawnPoint),
    },
    draggedItem: '',
    isTileSelected: false,
    coord: { x: -1, y: -1 },
};
