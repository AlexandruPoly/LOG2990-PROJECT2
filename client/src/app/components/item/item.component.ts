import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from '@app/interfaces/item';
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
    @Output() dragStart: EventEmitter<Item> = new EventEmitter<Item>();
    @Output() dragEnd: EventEmitter<void> = new EventEmitter<void>();

    onDragStart(): void {
        if (this.item.isActive) this.dragStart.emit(this.item);
    }

    onDragEnd(): void {
        this.dragEnd.emit();
    }
}
