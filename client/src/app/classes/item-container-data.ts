import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
export class ItemContainerData {
    gameMap: GameMap;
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
    constructor(private itemService: ItemService) {}
    createContainer(gameMap: GameMap) {
        this.gameMap = gameMap;
    }
}
