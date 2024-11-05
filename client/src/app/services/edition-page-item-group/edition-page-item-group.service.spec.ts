import { TestBed } from '@angular/core/testing';

import { Coordinate } from '@app/interfaces/coordinate';
import { MOCK_GAME_3, MOCK_TILE, MOCK_TILE_ITEM, MOCK_TILE_ITEM_2, MOCK_TILE_WALL } from '@app/mocks/mock-games';
import { MOCK_ITEM_CONTAINER_DATA } from '@app/mocks/mock-item-container-data';

import { ItemToPlaceDataService } from '@app/services/item-to-place-data/item-to-place-data.service';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from '@common/const-items';
import { EditionPageItemGroupService } from './edition-page-item-group.service';

describe('EditionPageItemGroupService', () => {
    let service: EditionPageItemGroupService;
    let itemServiceSpy: jasmine.SpyObj<ItemService>;
    let itemToPlaceDataServiceSpy: jasmine.SpyObj<ItemToPlaceDataService>;
    beforeEach(() => {
        const spy = jasmine.createSpyObj('ItemService', ['getSpawnPointAndItemNumber']);
        itemToPlaceDataServiceSpy = jasmine.createSpyObj('ItemToPlaceDataService', ['initialize', 'getTile', 'getItem']);
        TestBed.configureTestingModule({
            providers: [
                EditionPageItemGroupService,
                { provide: ItemService, useValue: spy },
                { provide: ItemToPlaceDataService, useValue: itemToPlaceDataServiceSpy },
            ],
        });
        service = TestBed.inject(EditionPageItemGroupService);
        itemServiceSpy = TestBed.inject(ItemService) as jasmine.SpyObj<ItemService>;
        itemToPlaceDataServiceSpy = TestBed.inject(ItemToPlaceDataService) as jasmine.SpyObj<ItemToPlaceDataService>;
        itemToPlaceDataServiceSpy.gameMap = MOCK_GAME_3;
        itemToPlaceDataServiceSpy.numberSpawnPointToPlace = 0;
        itemToPlaceDataServiceSpy.numberRandItemToPlace = 0;
        itemToPlaceDataServiceSpy.lightSaber = MOCK_ITEM_CONTAINER_DATA.item1;
        itemToPlaceDataServiceSpy.helmet = MOCK_ITEM_CONTAINER_DATA.item2;
        itemToPlaceDataServiceSpy.portal = MOCK_ITEM_CONTAINER_DATA.item3;
        itemToPlaceDataServiceSpy.rayGun = MOCK_ITEM_CONTAINER_DATA.item4;
        itemToPlaceDataServiceSpy.jetPack = MOCK_ITEM_CONTAINER_DATA.item5;
        itemToPlaceDataServiceSpy.shoes = MOCK_ITEM_CONTAINER_DATA.item6;
        itemToPlaceDataServiceSpy.randomItem = MOCK_ITEM_CONTAINER_DATA.randItem;
        itemToPlaceDataServiceSpy.spawnPoint = MOCK_ITEM_CONTAINER_DATA.spawnItem;
        itemToPlaceDataServiceSpy.itemList = MOCK_ITEM_CONTAINER_DATA.itemList;
        itemToPlaceDataServiceSpy.draggedItem = '';
        itemToPlaceDataServiceSpy.isTileSelected = false;
        itemToPlaceDataServiceSpy.coord = { x: -1, y: -1 };
        itemToPlaceDataServiceSpy.getTile.and.callFake((coord: Coordinate) => {
            return MOCK_GAME_3.mapGrid[coord.x][coord.y];
        });
        itemToPlaceDataServiceSpy.getItem.and.callFake((itemType: string) => {
            return itemToPlaceDataServiceSpy.itemList[itemType];
        });
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    it('should return the correct value for numberRandItemToPlace', () => {
        itemToPlaceDataServiceSpy.numberRandItemToPlace = 2;
        expect(service.numberRandItemToPlace).toBe(2);
    });
    it('should set the coordinate correctly', () => {
        const coord: Coordinate = { x: 2, y: 3 };
        service.setCoord(coord);
        expect(itemToPlaceDataServiceSpy.coord).toEqual(coord);
    });

    it('should add item to a valid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        service.addItemToTile(coord);
        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe(ItemType.LightSaber);
    });
    it('should not add item to an invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE_WALL;
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        service.addItemToTile(coord);
        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe('');
    });
    it('should increase number of items placable when removing item from invalid tile', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE_WALL;
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        service.addItemToTile(coord);
        expect(itemToPlaceDataServiceSpy.getItem(ItemType.LightSaber).isActive).toBe(true);
    });
    it('should set draggedItem and coord, and remove item from tile if tile is not selected', () => {
        const itemType = ItemType.LightSaber;
        const coord: Coordinate = { x: 0, y: 1 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][1] = MOCK_TILE_ITEM;
        itemToPlaceDataServiceSpy.isTileSelected = false;
        spyOn(service, 'removeItemFromTile');
        service.dragItemFromTile(coord);
        expect(itemToPlaceDataServiceSpy.draggedItem).toBe(itemType);
        expect(itemToPlaceDataServiceSpy.coord).toEqual(coord);
        expect(service.removeItemFromTile).toHaveBeenCalledWith(coord);
    });

    it('should set the draggedItem to an empty character if the tile is empty', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType = undefined;
        itemToPlaceDataServiceSpy.isTileSelected = false;
        service.dragItemFromTile(coord);
        expect(itemToPlaceDataServiceSpy.draggedItem).toBe('');
    });

    it('should not set draggedItem and coord, or remove item from tile if tile is selected', () => {
        const itemType = ItemType.LightSaber;
        const coord: Coordinate = { x: 3, y: 3 };
        itemToPlaceDataServiceSpy.isTileSelected = true;
        itemToPlaceDataServiceSpy.coord = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.draggedItem = '';
        spyOn(service, 'removeItemFromTile');

        service.dragItemFromTile(coord);

        expect(itemToPlaceDataServiceSpy.draggedItem).not.toBe(itemType);
        expect(itemToPlaceDataServiceSpy.coord).not.toEqual(coord);
        expect(service.removeItemFromTile).not.toHaveBeenCalled();
    });
    it('should remove item from tile correctly', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        service.removeItemFromTile(coord);

        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });

    it('should set tile', () => {
        service.setIsTileSelected(true);
        expect(itemToPlaceDataServiceSpy.isTileSelected).toBe(true);
    });

    it('should delete item and increase count of placable items', () => {
        const coord: Coordinate = { x: 0, y: 0 };
        MOCK_TILE.itemType = ItemType.LightSaber;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        service.deleteItemFromTile(coord);
        expect(itemToPlaceDataServiceSpy.getItem(ItemType.LightSaber).isActive).toBe(true);
        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });
    describe('initiateNItemToPlace', () => {
        it('should call changeNItemPlaceable for each tile with an itemType', () => {
            itemServiceSpy.getSpawnPointAndItemNumber.and.returnValue(2);
            itemToPlaceDataServiceSpy.gameMap._id = 'someId';

            itemToPlaceDataServiceSpy.gameMap.mapGrid = [
                [MOCK_TILE_ITEM, MOCK_TILE],
                [MOCK_TILE, MOCK_TILE_ITEM_2],
            ];
            spyOn(service, 'changeNItemPlaceable');
            service.initiateNItemToPlace();
            expect(service.changeNItemPlaceable).toHaveBeenCalledWith(ItemType.LightSaber, false);
            expect(service.changeNItemPlaceable).toHaveBeenCalledWith(ItemType.SpawnPoint, false);
        });

        it('should not call changeNItemPlaceable if gameMap does not have an _id', () => {
            itemServiceSpy.getSpawnPointAndItemNumber.and.returnValue(2);
            itemToPlaceDataServiceSpy.gameMap._id = '';
            spyOn(service, 'changeNItemPlaceable');
            service.initiateNItemToPlace();
            expect(service.changeNItemPlaceable).not.toHaveBeenCalled();
        });
    });
    it('should addItemToTile if  dragCoordinate is called with coord', () => {
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType = '';
        service.dragCoordinates({ x: 0, y: 0 });
        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe(ItemType.LightSaber);
    });
    it('should call dragToPastCoord if there already an item', () => {
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        spyOn(service, 'dragOnPastCoordinate');
        itemToPlaceDataServiceSpy.coord = { x: 0, y: 0 };
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE_ITEM;
        service.dragCoordinates({ x: 0, y: 0 });
        expect(service.dragOnPastCoordinate).toHaveBeenCalled();
    });
    describe('dragOnPastCoordinate', () => {
        it('should increase number of items placable if draggedItem is not empty', () => {
            itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
            spyOn(service, 'changeNItemPlaceable');
            service.dragOnPastCoordinate();
            expect(service.changeNItemPlaceable).toHaveBeenCalledWith(ItemType.LightSaber, true);
        });
        it('should not increase number of items placable if draggedItem is empty', () => {
            itemToPlaceDataServiceSpy.coord = { x: 1, y: 1 };
            spyOn(service, 'addItemToTile');
            service.dragOnPastCoordinate();
            expect(service.addItemToTile).toHaveBeenCalled();
        });
    });
    describe('dragCoordinatesOutOfMap', () => {
        it('should increase number of items placable if draggedItem is not empty', () => {
            itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
            spyOn(service, 'changeNItemPlaceable');
            service.dragCoordinatesOutOfMap();
            expect(service.changeNItemPlaceable).toHaveBeenCalledWith(ItemType.LightSaber, true);
        });
        it('should not increase number of items placable if draggedItem is empty', () => {
            itemToPlaceDataServiceSpy.draggedItem = '';
            service.dragCoordinatesOutOfMap();
            spyOn(service, 'changeNItemPlaceable');
            expect(service.changeNItemPlaceable).not.toHaveBeenCalled();
        });
    });
    it('should get Drag Item', () => {
        itemToPlaceDataServiceSpy.draggedItem = ItemType.LightSaber;
        expect(service.getDraggedItem()).toBe(ItemType.LightSaber);
    });
    it('should set coord, set dragged item and remove item from tile if dragItemFromTile is called', () => {
        MOCK_TILE.itemType = ItemType.LightSaber;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        itemToPlaceDataServiceSpy.lightSaber.isActive = false;
        const coord: Coordinate = { x: 0, y: 0 };
        service.dragItemFromTile(coord);
        expect(itemToPlaceDataServiceSpy.draggedItem).toBe(ItemType.LightSaber);
        expect(itemToPlaceDataServiceSpy.coord).toEqual(coord);
        expect(itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0].itemType).toBe(undefined);
    });
    it('should set coord, set dragged item and decrease item if dragItemFromItem is called', () => {
        MOCK_TILE.itemType = ItemType.LightSaber;
        itemToPlaceDataServiceSpy.gameMap.mapGrid[0][0] = MOCK_TILE;
        service.dragItemFromItem(ItemType.LightSaber);
        expect(itemToPlaceDataServiceSpy.draggedItem).toBe(ItemType.LightSaber);
        expect(itemToPlaceDataServiceSpy.coord).toEqual({ x: -1, y: -1 });
        expect(itemToPlaceDataServiceSpy.getItem(ItemType.LightSaber).isActive).toBe(false);
    });

    it('should reset item container values', () => {
        spyOn(service, 'initiateNItemToPlace');
        itemToPlaceDataServiceSpy.lightSaber.isActive = true;
        service.resetItemContainer();
        expect(service.initiateNItemToPlace).toHaveBeenCalled();
    });
    describe('changeNItemPlaceable', () => {
        it('should set isActive true when type isnt rand or spawn', () => {
            itemToPlaceDataServiceSpy.lightSaber.isActive = false;
            service.changeNItemPlaceable(ItemType.LightSaber, true);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.LightSaber).isActive).toBe(true);
        });
        it('should set isActive false when type isnt rand or spawn', () => {
            itemToPlaceDataServiceSpy.lightSaber.isActive = true;
            service.changeNItemPlaceable(ItemType.LightSaber, false);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.LightSaber).isActive).toBe(false);
        });
        it('should increase number of items placable when type isSpawnPoint', () => {
            itemToPlaceDataServiceSpy.numberSpawnPointToPlace = 0;
            itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive = false;
            service.changeNItemPlaceable(ItemType.SpawnPoint, true);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive).toBe(true);
            expect(itemToPlaceDataServiceSpy.numberSpawnPointToPlace).toBe(1);
        });
        it('should increase number of items placable when type RandomItem', () => {
            itemToPlaceDataServiceSpy.numberRandItemToPlace = 0;
            itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive = false;
            service.changeNItemPlaceable(ItemType.RandomItem, true);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive).toBe(true);
            expect(itemToPlaceDataServiceSpy.numberRandItemToPlace).toBe(1);
        });

        it('should decrease number of items placable when type isSpawnPoint', () => {
            itemToPlaceDataServiceSpy.numberSpawnPointToPlace = 2;
            itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive = true;
            service.changeNItemPlaceable(ItemType.SpawnPoint, false);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive).toBe(true);
            expect(itemToPlaceDataServiceSpy.numberSpawnPointToPlace).toBe(1);
        });
        it('should decrease number of items placable when type RandomItem', () => {
            itemToPlaceDataServiceSpy.numberRandItemToPlace = 2;
            itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive = true;
            service.changeNItemPlaceable(ItemType.RandomItem, false);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive).toBe(true);
            expect(itemToPlaceDataServiceSpy.numberRandItemToPlace).toBe(1);
        });
        it('should decrease number of items placable when type RandomItem', () => {
            itemToPlaceDataServiceSpy.numberRandItemToPlace = 1;
            itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive = true;
            service.changeNItemPlaceable(ItemType.RandomItem, false);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.RandomItem).isActive).toBe(false);
            expect(itemToPlaceDataServiceSpy.numberRandItemToPlace).toBe(0);
        });
        it('should decrease number of items placable when type isSpawnPoint', () => {
            itemToPlaceDataServiceSpy.numberSpawnPointToPlace = 1;
            itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive = true;
            service.changeNItemPlaceable(ItemType.SpawnPoint, false);
            expect(itemToPlaceDataServiceSpy.getItem(ItemType.SpawnPoint).isActive).toBe(false);
            expect(itemToPlaceDataServiceSpy.numberSpawnPointToPlace).toBe(0);
        });
    });
});
