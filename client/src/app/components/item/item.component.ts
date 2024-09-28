import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { ItemContainerService } from '@app/services/Item-Container/item-container.service';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [ngClass]="{ 'active-class': item.isActive, 'inactive-class': !item.isActive }"
        [ngStyle]="{ 'background-image': 'url(' + item.itemType + ')' }"
        [style.width]="itemDimension"
        draggable="true"
        (dragstart)="onDragStart()"
    >
        <label>{{ label }}</label>
    </div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class ItemComponent {
    constructor(private itemContainerService: ItemContainerService) {}

    @Input() item: Item;
    @Input() itemDimension: string;
    @Input() label: string;

    onDragStart(): void {
        if (this.item.isActive) this.itemContainerService.dragItemFromItem(this.item.itemType);
    }
}
