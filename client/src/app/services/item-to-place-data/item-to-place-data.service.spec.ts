import { TestBed } from '@angular/core/testing';
import { GameMap } from '@app/interfaces/game-map';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from '@common/const-items';
import { ItemToPlaceDataService } from './item-to-place-data.service';

describe('ItemToPlaceDataService', () => {
    let service: ItemToPlaceDataService;
    let itemServiceSpy: jasmine.SpyObj<ItemService>;
    let gameMap: GameMap;

    beforeEach(() => {
        itemServiceSpy = jasmine.createSpyObj('ItemService', ['createItem', 'getSpawnPointAndItemNumber']);
        gameMap = MOCK_GAME_1;

        TestBed.configureTestingModule({
            providers: [ItemToPlaceDataService, { provide: ItemService, useValue: itemServiceSpy }],
        });

        service = TestBed.inject(ItemToPlaceDataService);
        service.initialize(gameMap);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return the correct item from itemList', () => {
        const itemType = ItemType.LightSaber;
        const item = service.getItem(itemType);
        expect(item).toBe(service.lightSaber);
    });

    it('should return the correct tile from mapGrid', () => {
        const coord = { x: 1, y: 1 };
        const tile = service.getTile(coord);
        expect(tile).toBe(gameMap.mapGrid[1][1]);
    });

    it('should return the correct mapGrid', () => {
        const mapGrid = service.mapGrid;
        expect(mapGrid).toBe(gameMap.mapGrid);
    });
});
