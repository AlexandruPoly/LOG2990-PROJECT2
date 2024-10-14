import { TestBed } from '@angular/core/testing';

import { Coordinate } from '@app/interfaces/coordinate';
import { mockGame3, mockTile, mockTileWall } from '@app/mocks/mock-games';
import { ITEM_CONTAINER_DATA } from '@app/mocks/mock-item-container-data';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';
import { ItemContainerService } from './item-container.service';

describe('ItemContainerService', () => {
    let service: ItemContainerService;
    let itemServiceSpy: jasmine.SpyObj<ItemService>;

    beforeEach(() => {
        const spy = jasmine.createSpyObj('ItemService', ['getSpawnPointAndItemNumber']);

        TestBed.configureTestingModule({
            providers: [ItemContainerService, { provide: ItemService, useValue: spy }],
        });
        service = TestBed.inject(ItemContainerService);
        itemServiceSpy = TestBed.inject(ItemService) as jasmine.SpyObj<ItemService>;
        service.itemContainerData = JSON.parse(JSON.stringify(ITEM_CONTAINER_DATA));
        service.itemContainerData.gameMap = JSON.parse(JSON.stringify(mockGame3));
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set the coordinate correctly', () => {
        const coord: Coordinate = { x: 2, y: 3 };
        service.setCoord(coord);
        expect(service.itemContainerData.coord).toEqual(coord);
    });

    it('should add item to a valid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.addItemToTile(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Lightsaber);
    });
    it('should not add item to an invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTileWall;
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.addItemToTile(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe('');
    });
    it('should increase number of items placable when removing item from invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTileWall;
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.addItemToTile(coord);
        expect(service.itemContainerData.lightsaber.isActive).toBe(true);
    });
    it('should set draggedItem and coord, and remove item from tile if tile is not selected', () => {
        const itemType = ItemType.Lightsaber;
        const coord: Coordinate = { x: 3, y: 3 };
        service.itemContainerData.isTileSelected = false;
        spyOn(service, 'removeItemFromTile');
        service.dragItemFromTile(itemType, coord);
        expect(service.itemContainerData.draggedItem).toBe(itemType);
        expect(service.itemContainerData.coord).toEqual(coord);
        expect(service.removeItemFromTile).toHaveBeenCalledWith(coord);
    });

    it('should not set draggedItem and coord, or remove item from tile if tile is selected', () => {
        const itemType = ItemType.Lightsaber;
        const coord: Coordinate = { x: 3, y: 3 };
        service.itemContainerData.isTileSelected = true;
        service.itemContainerData.coord = { x: 0, y: 0 };
        service.itemContainerData.draggedItem = '';
        spyOn(service, 'removeItemFromTile');

        service.dragItemFromTile(itemType, coord);

        expect(service.itemContainerData.draggedItem).not.toBe(itemType);
        expect(service.itemContainerData.coord).not.toEqual(coord);
        expect(service.removeItemFromTile).not.toHaveBeenCalled();
    });
    it('should remove item from tile correctly', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.removeItemFromTile(coord);

        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });

    it('should delete item and increase count of placable items', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        mockTile.itemType = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.deleteItemFromTile(coord);
        expect(service.itemContainerData.lightsaber.isActive).toBe(true);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });

    it('should initiate container values correctly', () => {
        itemServiceSpy.getSpawnPointAndItemNumber.and.returnValue(2);
        mockGame3.mapGrid[0][0] = mockTile;
        mockGame3.mapGrid[0][0].itemType = ItemType.Lightsaber;
        service.initiateContainerValue(mockGame3.mapGrid);
        expect(service.itemContainerData.numberSpawnPointToPlace).toBe(2);
        expect(service.itemContainerData.numberRandItemToPlace).toBe(2);
        expect(service.itemContainerData.lightsaber.isActive).toBe(false);
        mockGame3.mapGrid[0][0].itemType = '';
    });
    it('should addItemToTile if  dragCoordinate is called with coord', () => {
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.gameMap.mapGrid[0][0].itemType = '';
        service.dragCoordinates({ x: 0, y: 0 });
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Lightsaber);
    });
    it('should put back the item at the last coord if  dragCoordinate is called with no coord', () => {
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.coord = { x: 0, y: 0 };
        service.dragCoordinates();
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Lightsaber);
    });
    it('should put back the item at the itemContainer if  dragCoordinate is called with no coord and the las coord is -1 -1', () => {
        service.itemContainerData.draggedItem = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.lightsaber.isActive = false;
        service.itemContainerData.coord = { x: -1, y: -1 };
        service.dragCoordinates();
        expect(service.itemContainerData.lightsaber.isActive).toBe(true);
    });
    it('should set coord, set dragged item and remove item from tile if dragItemFromTile is called', () => {
        mockTile.itemType = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.lightsaber.isActive = false;
        const coord: Coordinate = { x: 0, y: 0 };
        service.dragItemFromTile(ItemType.Lightsaber, coord);
        expect(service.itemContainerData.draggedItem).toBe(ItemType.Lightsaber);
        expect(service.itemContainerData.coord).toEqual(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });
    it('should set coord, set dragged item and decrease item if dragItemFromItem is called', () => {
        mockTile.itemType = ItemType.Lightsaber;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.dragItemFromItem(ItemType.Lightsaber);
        expect(service.itemContainerData.draggedItem).toBe(ItemType.Lightsaber);
        expect(service.itemContainerData.coord).toEqual({ x: -1, y: -1 });
        expect(service.itemContainerData.lightsaber.isActive).toBe(false);
    });

    it('should reset item container values', () => {
        service.itemContainerData.lightsaber.isActive = true;
        mockGame3.mapGrid[0][0] = mockTileWall;
        service.resetItemContainer(mockGame3.mapGrid);
        expect(service.itemContainerData.lightsaber.isActive).toBe(true);
    });
    it('should increase number of items placable', () => {
        service.itemContainerData.numberRandItemToPlace = 0;
        service.itemContainerData.numberSpawnPointToPlace = 0;
        service.itemContainerData.lightsaber.isActive = false;
        service.itemContainerData.helmet.isActive = false;
        service.itemContainerData.portal.isActive = false;
        service.itemContainerData.rayGun.isActive = false;
        service.itemContainerData.jetpack.isActive = false;
        service.itemContainerData.shoes.isActive = false;
        service.itemContainerData.randomItem.isActive = false;
        service.itemContainerData.spawnPoint.isActive = false;
        service.increaseNbItemPlacable(ItemType.Lightsaber);
        service.increaseNbItemPlacable(ItemType.Helmet);
        service.increaseNbItemPlacable(ItemType.Portal);
        service.increaseNbItemPlacable(ItemType.RayGun);
        service.increaseNbItemPlacable(ItemType.Jetpack);
        service.increaseNbItemPlacable(ItemType.Shoes);
        service.increaseNbItemPlacable(ItemType.RandomItem);
        service.increaseNbItemPlacable(ItemType.SpawnPoint);
        expect(service.itemContainerData.lightsaber.isActive).toBe(true);
        expect(service.itemContainerData.helmet.isActive).toBe(true);
        expect(service.itemContainerData.portal.isActive).toBe(true);
        expect(service.itemContainerData.rayGun.isActive).toBe(true);
        expect(service.itemContainerData.jetpack.isActive).toBe(true);
        expect(service.itemContainerData.shoes.isActive).toBe(true);
        expect(service.itemContainerData.randomItem.isActive).toBe(true);
        expect(service.itemContainerData.spawnPoint.isActive).toBe(true);
    });
    it('should decrease number of items placable', () => {
        service.itemContainerData.numberRandItemToPlace = 1;
        service.itemContainerData.numberSpawnPointToPlace = 1;
        service.decreaseNbItemPlacable(ItemType.Lightsaber);
        service.decreaseNbItemPlacable(ItemType.Helmet);
        service.decreaseNbItemPlacable(ItemType.Portal);
        service.decreaseNbItemPlacable(ItemType.RayGun);
        service.decreaseNbItemPlacable(ItemType.Jetpack);
        service.decreaseNbItemPlacable(ItemType.Shoes);
        service.decreaseNbItemPlacable(ItemType.RandomItem);
        service.decreaseNbItemPlacable(ItemType.SpawnPoint);
        expect(service.itemContainerData.lightsaber.isActive).toBe(false);
        expect(service.itemContainerData.helmet.isActive).toBe(false);
        expect(service.itemContainerData.portal.isActive).toBe(false);
        expect(service.itemContainerData.rayGun.isActive).toBe(false);
        expect(service.itemContainerData.jetpack.isActive).toBe(false);
        expect(service.itemContainerData.shoes.isActive).toBe(false);
        expect(service.itemContainerData.randomItem.isActive).toBe(false);
        expect(service.itemContainerData.spawnPoint.isActive).toBe(false);
    });
});
