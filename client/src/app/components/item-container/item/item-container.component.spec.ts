import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemContainerComponent } from './item-container.component';
import { ItemService } from '@app/services/item/item.service';
import { MAP_BIG_SPAWN_POINT } from 'src/const/const-game-map';

describe('ItemContainerComponent', () => {
    let component: ItemContainerComponent;
    let fixture: ComponentFixture<ItemContainerComponent>;

    beforeEach(() => {
        const itemServiceSpy = jasmine.createSpyObj('ItemService', ['createItem']);

        TestBed.configureTestingModule({
            imports: [ItemContainerComponent],
            providers: [{ provide: ItemService, useValue: itemServiceSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(ItemContainerComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should return empty string if numberPlaced is 0', () => {
        const result = component.getLabelItem(0);
        expect(result).toBe('');
    });

    it('should return numberPlaced as string if numberPlaced is greater than 0', () => {
        const result = component.getLabelItem(MAP_BIG_SPAWN_POINT);
        expect(result).toBe('6');
    });
});
