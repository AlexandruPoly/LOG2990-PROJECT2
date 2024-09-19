import { NgFor } from '@angular/common'; // Importer CommonModule
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TileComponent } from '@app/components/tile/tile.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { FULL_MAP_DIMENSION } from 'src/const/const-game-map';
/* ES5 */

@Component({
    selector: 'app-game-map',
    standalone: true,
    templateUrl: './game-map.component.html',
    styleUrls: ['./game-map.component.scss'],
    imports: [TileComponent, NgFor],
})
export class GameMapComponent implements OnInit {
    @Input() gameMap: GameMap;
    @Output() tileCoordToChange = new EventEmitter<Coordinate>();
    @Output() tileCoordToDelete = new EventEmitter<Coordinate>();
    @Output()
    tileDimension: string;
    ifIsDown: boolean = false;
    isLeftClick: boolean = true;
    ngOnInit(): void {
        this.tileDimension = `${FULL_MAP_DIMENSION / this.gameMap.mapSize}%`;
    }
    onRightClick(event: MouseEvent) {
        event.preventDefault();
    }
    onMouseUp() {
        this.ifIsDown = false;
    }

    onMouseDown(event: MouseEvent) {
        if (event.button === 0) {
            this.isLeftClick = true;
            this.ifIsDown = true;
        } else if (event.button === 2) {
            this.isLeftClick = false;
            this.ifIsDown = true;
        }
    }
    changeTile(coord: Coordinate) {
        this.tileCoordToChange.emit(coord);
    }
    deleteTile(coord: Coordinate) {
        this.tileCoordToDelete.emit(coord);
    }
    tileEntered(coord: Coordinate) {
        if (this.isLeftClick && this.ifIsDown) {
            this.tileCoordToChange.emit(coord);
        } else if (this.ifIsDown) {
            this.tileCoordToDelete.emit(coord);
        }
    }
}
