import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';
import { ItemService } from '@app/services/item/item.service';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [ngClass]="{ 'active-class': item.isActive, 'inactive-class': !item.isActive }"
        [ngStyle]="{ 'background-image': 'url(' + item.itemType + ')' }"
        [style.width]="itemDimension"
        draggable="true"
        (dragstart)="onDragStart()"
        (dragend)="onDragEnd()"
    >
        <label>{{ label }}</label>
    </div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
    providers: [ItemService],
    imports: [CommonModule],
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;
    @Input() label: string;
    constructor(private itemContainerService: ItemContainerService) {}
    onDragStart(): void {
        if (this.item.isActive) this.itemContainerService.onDragStart(this.item);
    }

    onDragEnd(): void {
        this.itemContainerService.onDragEnd();
    }
}
