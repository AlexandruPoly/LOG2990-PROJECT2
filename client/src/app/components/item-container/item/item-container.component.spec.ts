import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemContainerComponent } from './item-container.component';
import { ItemService } from '@app/services/item/item.service';
import { TileService } from '@app/services/tile/tile.service';
import { GameMap } from '@app/interfaces/game-map';
import { ItemType } from 'src/const/const-items';
import { of } from 'rxjs';

describe('ItemContainerComponent', () => {
    let component: ItemContainerComponent;
    let fixture: ComponentFixture<ItemContainerComponent>;
    let itemService: jasmine.SpyObj<ItemService>;
    let tileService: jasmine.SpyObj<TileService>;

    beforeEach(async () => {
        const itemServiceSpy = jasmine.createSpyObj('ItemService', ['createItem', 'getSpawnPointAndItemNumber']);
        const tileServiceSpy = jasmine.createSpyObj('TileService', ['addItemToTile']);

        await TestBed.configureTestingModule({
            declarations: [ItemContainerComponent],
            providers: [
                { provide: ItemService, useValue: itemServiceSpy },
                { provide: TileService, useValue: tileServiceSpy },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ItemContainerComponent);
        component = fixture.componentInstance;
        itemService = TestBed.inject(ItemService) as jasmine.SpyObj<ItemService>;
        tileService = TestBed.inject(TileService) as jasmine.SpyObj<TileService>;

        itemService.createItem.and.callFake((type: ItemType) => ({ type, isActive: true }));
        itemService.getSpawnPointAndItemNumber.and.returnValue(of(1));
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize items and numbers on init', () => {
        const gameMap: GameMap = { _id: '1', mapSize: 10, mapGrid: [[]] };
        component.gameMap = gameMap;
        component.ngOnInit();

        expect(component.numberSpawnPointToPlace).toBe(1);
        expect(component.numberRandItemToPlace).toBe(1);
        expect(itemService.getSpawnPointAndItemNumber).toHaveBeenCalledWith(gameMap.mapSize);
    });

    it('should decrease number of items placeable on map', () => {
        const mapGrid = [
            [{ itemType: ItemType.Item1 }, { itemType: ItemType.Item2 }],
            [{ itemType: ItemType.Item3 }, { itemType: ItemType.Item4 }],
        ];
        component.checkItemsOnMap(mapGrid);

        expect(component.item1.isActive).toBe(false);
        expect(component.item2.isActive).toBe(false);
        expect(component.item3.isActive).toBe(false);
        expect(component.item4.isActive).toBe(false);
    });

    it('should handle drag start and end', () => {
        const item = { type: ItemType.Item1, isActive: true };
        component.onDragStart(item);
        expect(component.draggedItem).toBe(item);

        component.onDragEnd();
        expect(component.draggedItem).toBeNull();
    });

    it('should add item to map and decrease number of items placeable', () => {
        const coord = { x: 0, y: 0 };
        const item = { type: ItemType.Item1, isActive: true };
        component.draggedItem = item;
        tileService.addItemToTile.and.returnValue(ItemType.Item1);

        component.addItemToMap(coord);
        expect(tileService.addItemToTile).toHaveBeenCalledWith(component.gameMap.mapGrid[coord.x][coord.y], item);
        expect(component.item1.isActive).toBe(false);
    });

    it('should increase number of items placeable', () => {
        component.increaseNbItemPlacable(ItemType.Item1);
        expect(component.item1.isActive).toBe(true);

        component.increaseNbItemPlacable(ItemType.RandItem);
        expect(component.numberRandItemToPlace).toBe(2);
        expect(component.randItem.isActive).toBe(true);
    });

    it('should decrease number of items placeable', () => {
        component.decreaseNbItemPlacable(ItemType.Item1);
        expect(component.item1.isActive).toBe(false);

        component.decreaseNbItemPlacable(ItemType.RandItem);
        expect(component.numberRandItemToPlace).toBe(0);
        expect(component.randItem.isActive).toBe(false);
    });
});
