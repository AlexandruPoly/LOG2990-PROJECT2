import { NgFor } from '@angular/common'; // Importer CommonModule
import { Component, Input, OnInit } from '@angular/core';
import { GameMap } from '@app/classes/game-map';
import { TileComponent } from '@app/components/tile/tile.component';

// TODO : Avoir un fichier séparé pour les constantes!
export const DEFAULT_WIDTH = 200;
export const DEFAULT_HEIGHT = 200;

// TODO : Déplacer ça dans un fichier séparé accessible par tous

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
