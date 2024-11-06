import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemService } from '@app/services/item/item.service';
import { NbPlayers } from 'src/const/const-game-map';
import { EditionPageItemGroupComponent } from './edition-page-item-group.component';

describe('ItemContainerComponent', () => {
    let component: EditionPageItemGroupComponent;
    let fixture: ComponentFixture<EditionPageItemGroupComponent>;

    beforeEach(() => {
        const itemServiceSpy = jasmine.createSpyObj('ItemService', ['createItem']);

        TestBed.configureTestingModule({
            imports: [EditionPageItemGroupComponent],
            providers: [{ provide: ItemService, useValue: itemServiceSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(EditionPageItemGroupComponent);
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
        const result = component.getLabelItem(NbPlayers.BigSizeMap);
        expect(result).toBe(NbPlayers.BigSizeMap.toString());
    });
    it('should return itemToPlaceDataService', () => {
        const result = component.getItemToPlaceDataService();
        expect(result).not.toBeUndefined();
    });
});
