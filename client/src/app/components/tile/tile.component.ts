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
    @Output() rightClickOnTile = new EventEmitter<Coordinate>();
    @Output() leftClickOnTile = new EventEmitter<Coordinate>();
    @Output() enterTile = new EventEmitter<Coordinate>();
    @Output() mouseUpTile = new EventEmitter<Coordinate>();

    onTileClick(event: MouseEvent, coord: Coordinate) {
        event.preventDefault();
        if (event.button === 2) {
            this.rightClickOnTile.emit(coord);
        } else if (event.button === 0) {
            this.leftClickOnTile.emit(coord);
        }
    }
    onTileEnter(coord: Coordinate) {
        this.enterTile.emit(coord);
    }
    onTileMouseUp(coord: Coordinate) {
        this.mouseUpTile.emit(coord);
    }
}
