import { NgFor } from '@angular/common'; // Importer CommonModule
import { Component, Input, OnInit } from '@angular/core';
import { TileComponent } from '@app/components/tile/tile.component';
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
    tileDimension: number;
    ngOnInit(): void {
        this.tileDimension = this.mapDimension / this.gameMap.mapSize;
    }
}
