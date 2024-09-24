import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Tile } from '@app/interfaces/tile';
import { TileService } from 'src/app/services/tile/tile.service';
import { GameMode } from 'src/const/const-game-map';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class GameMapService {
    constructor(private tileService: TileService) {}
    createGameMap(mapSize: number, gameMode: GameMode): GameMap {
        const newGameMap: GameMap = {
            mapSize,
            mapGrid: this.generateMapGrid(mapSize),
            mapName: '',
            gameMode,
            mapImage: null,
            isVisible: false,
            mapComment: '',
            lastModified: new Date().toDateString(),
        };
        return newGameMap;
    }

    private generateMapGrid(mapSize: number): Tile[][] {
        const mapGrid: Tile[][] = [];
        for (let i = 0; i < mapSize; i++) {
            mapGrid[i] = [];
            for (let j = 0; j < mapSize; j++) {
                mapGrid[i][j] = this.tileService.createTile(TileType.Ground, { x: i, y: j });
            }
        }
        return mapGrid;
    }
}
