import { TestBed } from '@angular/core/testing';
import { Item } from '@app/interfaces/item';
import { MAP_BIG_SIZE, MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SIZE, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT } from 'src/const/const-game-map';
import { ItemType } from 'src/const/const-items';
import { ItemService } from './item.service';

describe('ItemService', () => {
    let service: ItemService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(ItemService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should create an item with the given type', () => {
        const itemType: ItemType = 'someItemType';
        const item: Item = service.createItem(itemType);
        expect(item.itemType).toBe(itemType);
        expect(item.isActive).toBe(true);
    });

    it('should return correct spawn point for big map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(MAP_BIG_SIZE);
        expect(spawnPoint).toBe(MAP_BIG_SPAWN_POINT);
    });

    it('should return correct spawn point for medium map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(MAP_MEDIUM_SIZE);
        expect(spawnPoint).toBe(MAP_MEDIUM_SPAWN_POINT);
    });

    it('should return correct spawn point for small map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(0); // Assuming 0 is the small map size
        expect(spawnPoint).toBe(MAP_SMALL_SPAWN_POINT);
    });

    it('should set item as placable', () => {
        const item: Item = { itemType: 'someItemType', isActive: false };
        const updatedItem = service.itemPlacable(item);
        expect(updatedItem.isActive).toBe(true);
    });

    it('should set item as not placable', () => {
        const item: Item = { itemType: 'someItemType', isActive: true };
        const updatedItem = service.itemNotPlacable(item);
        expect(updatedItem.isActive).toBe(false);
    });
});
