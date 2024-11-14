import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from '@common/const-items';
import { Tile } from '@common/tile';
@Injectable({
    providedIn: 'root',
})
export class ItemToPlaceDataService {
    gameMap: GameMap;
    lightSaber: Item;
    helmet: Item;
    portal: Item;
    rayGun: Item;
    jetPack: Item;
    iceSkates: Item;
    randomItem: Item;
    spawnPoint: Item;
    numberSpawnPointToPlace: number;
    numberItemToPlace: number;
    itemList: { [key: string]: Item };
    draggedItem: string;
    isTileSelected: boolean = false;
    coord: Coordinate = { x: -1, y: -1 };
    constructor(private itemService: ItemService) {}
    get mapGrid(): Tile[][] {
        return this.gameMap.mapGrid;
    }
    initialize(gameMap: GameMap): void {
        this.gameMap = gameMap;
        this.lightSaber = this.itemService.createItem(ItemType.LightSaber);
        this.helmet = this.itemService.createItem(ItemType.Helmet);
        this.portal = this.itemService.createItem(ItemType.Portal);
        this.rayGun = this.itemService.createItem(ItemType.RayGun);
        this.jetPack = this.itemService.createItem(ItemType.JetPack);
        this.iceSkates = this.itemService.createItem(ItemType.IceSkates);
        this.randomItem = this.itemService.createItem(ItemType.RandomItem);
        this.spawnPoint = this.itemService.createItem(ItemType.SpawnPoint);
        this.numberSpawnPointToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize));
        this.numberItemToPlace = Number(this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize));
        this.initializeItemList();
        this.draggedItem = '';
    }
    initializeItemList(): void {
        this.itemList = {
            [ItemType.LightSaber]: this.lightSaber,
            [ItemType.Helmet]: this.helmet,
            [ItemType.Portal]: this.portal,
            [ItemType.RayGun]: this.rayGun,
            [ItemType.JetPack]: this.jetPack,
            [ItemType.IceSkates]: this.iceSkates,
            [ItemType.RandomItem]: this.randomItem,
            [ItemType.SpawnPoint]: this.spawnPoint,
        };
    }

    changeStateAllItems(newState: boolean): void {
        for (const itemType in this.itemList) {
            if (itemType !== ItemType.SpawnPoint) {
                this.itemList[itemType].isActive = newState;
            }
        }
    }
    getItem(itemType: string): Item {
        return this.itemList[itemType];
    }

    getTile(coord: Coordinate): Tile {
        return this.gameMap.mapGrid[coord.x][coord.y];
    }
}
