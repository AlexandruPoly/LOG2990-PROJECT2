import { Component, Input } from '@angular/core';
import { Tile } from '@app/interfaces/tile';

@Component({
    selector: 'app-tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
})
export class TileComponent {
    @Input() tile: Tile;
    @Input() tileDimension: number;
    get formattedTileDimension(): string {
        return `${this.tileDimension}px`;
    }
}
