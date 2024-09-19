import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameMap } from '@app/interfaces/game-map';
import { EightBitButtonComponent } from '../eight-bit-button/eight-bit-button.component';

@Component({
    selector: 'app-map-item',
    standalone: true,
    templateUrl: './map-item.component.html',
    styleUrls: ['./map-item.component.scss'],
    imports: [RouterLink, EightBitButtonComponent],
})
export class MapItemComponent {
    @Input() mapitem: GameMap;
    @Input() index: number = 0;
    @Output() itemclicked = new EventEmitter<GameMap>();

    clickItem() {
        this.itemclicked.emit(this.mapitem);
    }
}
