import { Component, Input } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { ItemType } from 'src/const/const-items';

@Component({
    selector: 'app-item',
    template: ` <div
        id="tile"
        [style.backgroundImage]="'url(' + item.tileUrl + ')'"
        [style.width]="tileDimension"
        (click)="getCoord(item.tileCoord)"
    ></div>`,
    styleUrls: ['./item.component.scss'],
    standalone: true,
})
export class ItemComponent {
    @Input() item: ItemType;
    @Input() tileDimension: string;

    getCoord(coord: Coordinate): void {
        console.log(coord);
    }
}
