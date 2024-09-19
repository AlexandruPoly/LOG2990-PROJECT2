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
            this.itemService.changeItemType(item, itemType);
        }
    }
}
