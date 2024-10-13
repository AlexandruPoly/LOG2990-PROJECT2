import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
export class ItemContainerData {
    gameMap: GameMap;
    lightsaber: Item = this.itemService.createItem(ItemType.Lightsaber);
    helmet: Item = this.itemService.createItem(ItemType.Helmet);
    portal: Item = this.itemService.createItem(ItemType.Portal);
    rayGun: Item = this.itemService.createItem(ItemType.RayGun);
    jetpack: Item = this.itemService.createItem(ItemType.Jetpack);
    shoes: Item = this.itemService.createItem(ItemType.Shoes);
    randomItem: Item = this.itemService.createItem(ItemType.RandomItem);
    spawnPoint: Item = this.itemService.createItem(ItemType.SpawnPoint);
    numberSpawnPointToPlace: number;
    numberRandItemToPlace: number;
    itemList: Item[] = [this.lightsaber, this.helmet, this.portal, this.rayGun, this.jetpack, this.shoes, this.randomItem, this.spawnPoint];
    draggedItem: string;
    isTileSelected: boolean = false;
    coord: Coordinate = { x: -1, y: -1 };
    constructor(private itemService: ItemService) {}
}
