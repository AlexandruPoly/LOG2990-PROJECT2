import { NgFor } from '@angular/common'; // Importer CommonModule
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TileComponent } from '@app/components/tile/tile.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';

@Component({
    selector: 'app-game-map',
    standalone: true,
    templateUrl: './game-map.component.html',
    styleUrls: ['./game-map.component.scss'],
    imports: [TileComponent, NgFor],
})
export class GameMapComponent implements OnInit {
    @Input() gameMap: GameMap;
    @Input() mapDimension: number;
    @Output() coordFromTile = new EventEmitter<Coordinate>();
    tileDimension: string;
    ngOnInit(): void {
        this.tileDimension = `${this.mapDimension / this.gameMap.mapSize}px`;
    }
    getTile(coord: Coordinate) {
        this.coordFromTile.emit(coord);
    }
}
