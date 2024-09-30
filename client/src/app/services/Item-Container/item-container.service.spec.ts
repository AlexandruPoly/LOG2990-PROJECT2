import { TestBed } from '@angular/core/testing';

import { ItemContainerService } from './item-container.service';
import { ItemType } from 'src/const/const-items';
import { mockGame3, mockTile, mockTileWall } from '@app/mocks/mock-games';
import { ITEM_CONTAINER_DATA } from '@app/mocks/mock-item-container-data';
import { Coordinate } from '@app/interfaces/coordinate';
import { ItemService } from '@app/services/item/item.service';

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
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.addItemToTile(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Item1);
    });
    it('should not add item to an invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTileWall;
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.addItemToTile(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe('');
    });
    it('should increase number of items placable when removing item from invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTileWall;
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.addItemToTile(coord);
        expect(service.itemContainerData.item1.isActive).toBe(true);
    });
    it('should set draggedItem and coord, and remove item from tile if tile is not selected', () => {
        const itemType = ItemType.Item1;
        const coord: Coordinate = { x: 3, y: 3 };
        service.itemContainerData.isTileSelected = false;
        spyOn(service, 'removeItemFromTile');
        service.dragItemFromTile(itemType, coord);
        expect(service.itemContainerData.draggedItem).toBe(itemType);
        expect(service.itemContainerData.coord).toEqual(coord);
        expect(service.removeItemFromTile).toHaveBeenCalledWith(coord);
    });

    it('should not set draggedItem and coord, or remove item from tile if tile is selected', () => {
        const itemType = ItemType.Item1;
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
        mockTile.itemType = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.deleteItemFromTile(coord);
        expect(service.itemContainerData.item1.isActive).toBe(true);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });

    it('should initiate container values correctly', () => {
        itemServiceSpy.getSpawnPointAndItemNumber.and.returnValue(2);
        mockGame3.mapGrid[0][0] = mockTile;
        mockGame3.mapGrid[0][0].itemType = ItemType.Item1;
        service.initiateContainerValue(mockGame3.mapGrid);
        expect(service.itemContainerData.numberSpawnPointToPlace).toBe(2);
        expect(service.itemContainerData.numberRandItemToPlace).toBe(2);
        expect(service.itemContainerData.item1.isActive).toBe(false);
        mockGame3.mapGrid[0][0].itemType = '';
    });
    it('should addItemToTile if  dragCoordinate is called with coord', () => {
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.gameMap.mapGrid[0][0].itemType = '';
        service.dragCoordinates({ x: 0, y: 0 });
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Item1);
    });
    it('should put back the item at the last coord if  dragCoordinate is called with no coord', () => {
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.coord = { x: 0, y: 0 };
        service.dragCoordinates();
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(ItemType.Item1);
    });
    it('should put back the item at the itemContainer if  dragCoordinate is called with no coord and the las coord is -1 -1', () => {
        service.itemContainerData.draggedItem = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.item1.isActive = false;
        service.itemContainerData.coord = { x: -1, y: -1 };
        service.dragCoordinates();
        expect(service.itemContainerData.item1.isActive).toBe(true);
    });
    it('should set coord, set dragged item and remove item from tile if dragItemFromTile is called', () => {
        mockTile.itemType = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.itemContainerData.item1.isActive = false;
        const coord: Coordinate = { x: 0, y: 0 };
        service.dragItemFromTile(ItemType.Item1, coord);
        expect(service.itemContainerData.draggedItem).toBe(ItemType.Item1);
        expect(service.itemContainerData.coord).toEqual(coord);
        expect(service.itemContainerData.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });
    it('should set coord, set dragged item and decrease item if dragItemFromItem is called', () => {
        mockTile.itemType = ItemType.Item1;
        service.itemContainerData.gameMap.mapGrid[0][0] = mockTile;
        service.dragItemFromItem(ItemType.Item1);
        expect(service.itemContainerData.draggedItem).toBe(ItemType.Item1);
        expect(service.itemContainerData.coord).toEqual({ x: -1, y: -1 });
        expect(service.itemContainerData.item1.isActive).toBe(false);
    });

    it('should reset item container values', () => {
        service.itemContainerData.item1.isActive = true;
        mockGame3.mapGrid[0][0] = mockTileWall;
        service.resetItemContainer(mockGame3.mapGrid);
        expect(service.itemContainerData.item1.isActive).toBe(true);
    });
    it('should increase number of items placable', () => {
        service.itemContainerData.numberRandItemToPlace = 0;
        service.itemContainerData.numberSpawnPointToPlace = 0;
        service.itemContainerData.item1.isActive = false;
        service.itemContainerData.item2.isActive = false;
        service.itemContainerData.item3.isActive = false;
        service.itemContainerData.item4.isActive = false;
        service.itemContainerData.item5.isActive = false;
        service.itemContainerData.item6.isActive = false;
        service.itemContainerData.randItem.isActive = false;
        service.itemContainerData.spawnItem.isActive = false;
        service.increaseNbItemPlacable(ItemType.Item1);
        service.increaseNbItemPlacable(ItemType.Item2);
        service.increaseNbItemPlacable(ItemType.Item3);
        service.increaseNbItemPlacable(ItemType.Item4);
        service.increaseNbItemPlacable(ItemType.Item5);
        service.increaseNbItemPlacable(ItemType.Item6);
        service.increaseNbItemPlacable(ItemType.RandItem);
        service.increaseNbItemPlacable(ItemType.SpawnItem);
        expect(service.itemContainerData.item1.isActive).toBe(true);
        expect(service.itemContainerData.item2.isActive).toBe(true);
        expect(service.itemContainerData.item3.isActive).toBe(true);
        expect(service.itemContainerData.item4.isActive).toBe(true);
        expect(service.itemContainerData.item5.isActive).toBe(true);
        expect(service.itemContainerData.item6.isActive).toBe(true);
        expect(service.itemContainerData.randItem.isActive).toBe(true);
        expect(service.itemContainerData.spawnItem.isActive).toBe(true);
    });
    it('should decrease number of items placable', () => {
        service.itemContainerData.numberRandItemToPlace = 1;
        service.itemContainerData.numberSpawnPointToPlace = 1;
        service.decreaseNbItemPlacable(ItemType.Item1);
        service.decreaseNbItemPlacable(ItemType.Item2);
        service.decreaseNbItemPlacable(ItemType.Item3);
        service.decreaseNbItemPlacable(ItemType.Item4);
        service.decreaseNbItemPlacable(ItemType.Item5);
        service.decreaseNbItemPlacable(ItemType.Item6);
        service.decreaseNbItemPlacable(ItemType.RandItem);
        service.decreaseNbItemPlacable(ItemType.SpawnItem);
        expect(service.itemContainerData.item1.isActive).toBe(false);
        expect(service.itemContainerData.item2.isActive).toBe(false);
        expect(service.itemContainerData.item4.isActive).toBe(false);
        expect(service.itemContainerData.item5.isActive).toBe(false);
        expect(service.itemContainerData.item3.isActive).toBe(false);
        expect(service.itemContainerData.item6.isActive).toBe(false);
        expect(service.itemContainerData.randItem.isActive).toBe(false);
        expect(service.itemContainerData.spawnItem.isActive).toBe(false);
    });
});
