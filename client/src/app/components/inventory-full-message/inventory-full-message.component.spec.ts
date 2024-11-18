import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';
import { InventoryFullMessageComponent } from './inventory-full-message.component';

describe('InventoryFullMessageComponent', () => {
    let component: InventoryFullMessageComponent;
    let fixture: ComponentFixture<InventoryFullMessageComponent>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;

    beforeEach(async () => {
        const spy = jasmine.createSpyObj('InGameService', ['dropItem']);

        await TestBed.configureTestingModule({
            imports: [InventoryFullMessageComponent],
            providers: [{ provide: InGameService, useValue: spy }],
        }).compileComponents();

        fixture = TestBed.createComponent(InventoryFullMessageComponent);
        component = fixture.componentInstance;
        inGameServiceSpy = TestBed.inject(InGameService) as jasmine.SpyObj<InGameService>;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should select an item from the inventory', () => {
        const character: Character = { inventory: ['item1', 'item2', 'item3'] } as Character;
        component.character = character;
        component.selectItem(1);
        expect(component.selectedItem).toBe('item2');
    });

    it('should call dropItem on confirm', () => {
        component.selectedItem = 'item2';
        component.onConfirm();
        expect(inGameServiceSpy.dropItem).toHaveBeenCalledWith('item2');
    });
});
