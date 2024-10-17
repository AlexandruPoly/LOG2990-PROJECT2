import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { Item } from '@app/interfaces/item';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { ItemType } from 'src/const/const-items';
import { ItemComponent } from './item.component';

describe('ItemComponent', () => {
    let component: ItemComponent;
    let fixture: ComponentFixture<ItemComponent>;
    let itemContainerService: ItemContainerService;

    const mockItem: Item = {
        itemType: ItemType.Lightsaber,
        isActive: true,
    };

    beforeEach(async () => {
        const itemContainerServiceMock = {
            dragItemFromItem: jasmine.createSpy('dragItemFromItem'),
            itemContainerData: {
                draggedItem: '',
                coord: { x: 0, y: 0 },
            },
        };

        await TestBed.configureTestingModule({
            imports: [CommonModule, MatTooltip, ItemComponent],
            providers: [{ provide: ItemContainerService, useValue: itemContainerServiceMock }],
        }).compileComponents();

        fixture = TestBed.createComponent(ItemComponent);
        component = fixture.componentInstance;
        itemContainerService = TestBed.inject(ItemContainerService);
        component.item = mockItem;
        component.itemDimension = '100px';
        component.label = 'Test Item';
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display the correct tooltip message for ITEM1_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(mockItem.itemType);

        expect(tooltipMsg).toEqual('Cet objet donne +2 attaque et +2 rapidité');
    });

    it('should display the correct tooltip message for ITEM2_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(ItemType.Item2);
        expect(tooltipMsg).toEqual('Cet objet donne +2 vie et +2 défense');
    });

    it('should display the correct tooltip message for ITEM3_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(ItemType.Item3);
        expect(tooltipMsg).toEqual("Cet objet permet d'échanger les positions de deux joueurs");
    });

    it('should display the correct tooltip message for ITEM4_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(ItemType.Item4);
        expect(tooltipMsg).toEqual('Cet objet permet de commencer un combat à distance');
    });

    it('should display the correct tooltip message for ITEM5_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(ItemType.Item5);
        expect(tooltipMsg).toEqual("Cet objet permet d'ignorer les murs et les portes pendant un tour");
    });

    it('should display the correct tooltip message for ITEM6_ACTIVE_URL', () => {
        const tooltipMsg = component.getMsg(ItemType.Item6);
        expect(tooltipMsg).toEqual("Cet objet permet d'ignorer les effets de la glace et de l'eau pendant un tour");
    });

    it('should display the correct tooltip message for a random item type', () => {
        const tooltipMsg = component.getMsg(ItemType.RandItem);
        expect(tooltipMsg).toMatch("Un objet aléatoire sera choisi à la place de celui-ci au début d'une partie");
    });

    it('should display the correct tooltip message for a spawn item type', () => {
        const tooltipMsg = component.getMsg(ItemType.SpawnPoint);
        expect(tooltipMsg).toEqual("Ceci détermine l'emplacement de départ des joueurs");
    });

    it('should display the correct tooltip message for an invalid item type', () => {
        const tooltipMsg = component.getMsg('INVALID_ITEM_TYPE' as ItemType);
        expect(tooltipMsg).toEqual('');
    });

    it('should display the active class when the item is active', () => {
        component.item.isActive = true;
        fixture.detectChanges();

        const itemDiv = fixture.debugElement.query(By.css('.item img')).nativeElement;
        expect(itemDiv.classList.contains('active-class')).toBeTrue();
    });

    it('should display the inactive class when the item is inactive', () => {
        component.item.isActive = false;
        fixture.detectChanges();

        const itemDiv = fixture.debugElement.query(By.css('.item img')).nativeElement;
        expect(itemDiv.classList.contains('inactive-class')).toBeTrue();
    });

    it('should call dragItemFromItem on drag start if item is active', () => {
        component.item.isActive = true;
        component.onDragStart();

        expect(itemContainerService.dragItemFromItem).toHaveBeenCalled();
    });

    it('should not call dragItemFromItem on drag start if item is inactive', () => {
        component.item.isActive = false;
        component.onDragStart();
        expect(itemContainerService.dragItemFromItem).not.toHaveBeenCalled();
    });

    it('should set coordinates to -1 on mouse up if the dragged item matches the item type', () => {
        itemContainerService.itemContainerData.draggedItem = mockItem.itemType;
        component.onMouseUp();
        expect(itemContainerService.itemContainerData.coord).toEqual({ x: -1, y: -1 });
    });

    it('should not change coordinates on mouse up if the dragged item does not match', () => {
        itemContainerService.itemContainerData.draggedItem = 'OTHER_ITEM';
        const initialCoord = { ...itemContainerService.itemContainerData.coord };
        component.onMouseUp();
        expect(itemContainerService.itemContainerData.coord).toEqual(initialCoord);
    });
});
