import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from '@app/interfaces/item';
import { ItemService } from '@app/services/item/item.service';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [ngClass]="{ 'active-class': item.isActive, 'inactive-class': !item.isActive }"
        [ngStyle]="{ 'background-image': 'url(' + item.itemUrl + ')' }"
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
    @Output() dragStart: EventEmitter<Item> = new EventEmitter<Item>();
    @Output() dragEnd: EventEmitter<void> = new EventEmitter<void>();

    constructor(private itemService: ItemService) {}

    onDragStart(): void {
        if (this.item.nbPlacable >= 1) {
            this.dragStart.emit(this.item);
            if (this.item.nbPlacable === 0) {
                this.itemService.changeItemState(this.item);
            }
        }
    }

    onDragEnd(): void {
        this.dragEnd.emit();
    }
}
