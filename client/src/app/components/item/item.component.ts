import { Component, Input } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { Item } from '@app/interfaces/item';

@Component({
    selector: 'app-item',
    template: ` <div
        class="item"
        [style.backgroundImage]="'url(' + item.itemUrl + ')'"
        [style.width]="itemDimension"
        (click)="getCoord(item.itemCoord)"
    ></div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
})
export class ItemComponent {
    @Input() item: Item;
    @Input() itemDimension: string;

    getCoord(coord: Coordinate): void {
        console.log(coord);
    }
}
