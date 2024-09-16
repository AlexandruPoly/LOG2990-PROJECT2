import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';

@Component({
    selector: 'app-tile',
    standalone: true,
    templateUrl: './tile.component.html',
    styleUrls: ['./tile.component.scss'],
})
export class TileComponent {
    @Input() tile: Tile;
    @Input() tileDimension: string;
    @Output() clickOnTile = new EventEmitter<Coordinate>();
    getCoord(coord: Coordinate) {
        this.clickOnTile.emit(coord);
    }
}
