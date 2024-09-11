import { NgFor } from '@angular/common'; // Importer CommonModule
import { Component, Input, OnInit } from '@angular/core';
import { TileType } from 'src/const/const-tile';
import { Tile } from '../tile/tile.component';
// TODO : Avoir un fichier séparé pour les constantes!
export const DEFAULT_WIDTH = 200;
export const DEFAULT_HEIGHT = 200;

// TODO : Déplacer ça dans un fichier séparé accessible par tous

@Component({
    selector: 'map',
    standalone: true,
    templateUrl: './map.component.html',
    styleUrls: ['./map.component.scss'],
    imports: [Tile, NgFor],
})
export class Map implements OnInit {
    @Input() mapSize: number;
    mapGrid: TileType[][] = [];
    ngOnInit() {
        this.generateNewMap();
    }
    generateNewMap() {
        for (let i = 0; i < this.mapSize; i++) {
            this.mapGrid[i] = [];
            for (let j = 0; j < this.mapSize; j++) {
                this.mapGrid[i][j] = TileType.Ground;
            }
        }
    }
}
