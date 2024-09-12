import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Map } from '@app/interfaces/map';

@Component({
    selector: 'map-item',
    standalone: true,
    templateUrl: './map-item.html',
    styleUrls: ['./map-item.component.scss'],
    imports: [RouterLink],
})
export class MapItemComponent {
    @Input() mapItem: Map = {
        name: '',
        size: 0,
        gameMode: '',
        preImage: null,
        changeDate: new Date(),
    };
    @Input() index: number = 0;
    @Output() itemClicked = new EventEmitter<string>();

    clickItem() {
        this.itemClicked.emit(this.mapItem.name);
    }
}
