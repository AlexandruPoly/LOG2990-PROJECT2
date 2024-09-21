import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [ngStyle]="{ 'background-image': 'url(' + item.itemUrl + ')' }"
        [style.width]="itemDimension"
        draggable="true"
        (dragstart)="onDragStart()"
        (dragend)="onDragEnd()"
    ></div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
    providers: [ItemService],
    imports: [CommonModule],
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;
    @Output() dragStart: EventEmitter<Item> = new EventEmitter<Item>();
    @Output() dragEnd: EventEmitter<void> = new EventEmitter<void>();

    onDragStart(): void {
        this.dragStart.emit(this.item);
    }

    onDragEnd(): void {
        this.dragEnd.emit();
    }
}
