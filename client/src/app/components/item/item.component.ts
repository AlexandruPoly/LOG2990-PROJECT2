import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';
import { ItemType } from 'src/const/const-items';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [ngStyle]="{ 'background-image': 'url(' + item.itemUrl + ')' }"
        [style.width]="itemDimension"
        draggable="true"
        (dragstart)="onDragStart($event, item)"
        (dragover)="onDragOver($event)"
        (drop)="onDrop($event)"
        (click)="setActive(item, item.itemType)"
    ></div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
    providers: [ItemService],
    imports: [CommonModule],
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;

    constructor(private itemService: ItemService) {}

    setActive(item: Item, itemType: ItemType): void {
        if (item) {
            this.itemService.changeItemType(item);
        }
    }

    onDragStart(event: DragEvent, item: Item): void {
        event.dataTransfer?.setData('item', JSON.stringify(item));
        console.log('Dragging item:', item);
    }

    onDragOver(event: DragEvent): void {
        event.preventDefault(); // Necessary to allow the drop event
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        //const itemData = event.dataTransfer?.getData('item');
        //if (itemData) {
        //const droppedItem: Item = JSON.parse(itemData);
        console.log('Dropped item:');
        // Handle the drop logic here
        //}
    }
}
