import { TestBed } from '@angular/core/testing';
import { Item } from '@app/interfaces/item';
import { MapSize, NbPlayers } from 'src/const/const-game-map';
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

    it('should return correct spawn point for big map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(MapSize.BigSizeMap);
        expect(spawnPoint).toBe(NbPlayers.BigSizeMap);
    });

    it('should return correct spawn point for medium map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(MapSize.MediumSizeMap);
        expect(spawnPoint).toBe(NbPlayers.MediumSizeMap);
    });

    it('should return correct spawn point for small map size', () => {
        const spawnPoint = service.getSpawnPointAndItemNumber(0);
        expect(spawnPoint).toBe(NbPlayers.SmallSizeMap);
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
