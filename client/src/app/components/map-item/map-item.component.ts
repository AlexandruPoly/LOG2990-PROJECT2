import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMap } from '@app/interfaces/game-map';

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
