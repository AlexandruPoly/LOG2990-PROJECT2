import { GameMode, MAP_BIG_SIZE, MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT } from 'src/const/const-game-map';

import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Tile } from '@app/interfaces/tile';
import { TileService } from 'src/app/services/tile/tile.service';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class GameMapService {
    constructor(private tileService: TileService) {}
    createGameMap(mapSize?: number, gameMode?: GameMode): GameMap {
        const newGameMap: GameMap = {
            mapSize: mapSize || 0,
            mapGrid: this.generateMapGrid(mapSize || 0),
            mapName: '',
            gameMode: gameMode || GameMode.Classic,
            mapImage: null,
            spawnPointNumber: this.getSpawnPointNumber(mapSize || 0),
            objectNumber: this.getSpawnPointNumber(mapSize || 0),
            isVisible: false,
            mapComment: '',
            spawnPointCoord: [],
            objectCoord: [],
            lastModified: new Date().toDateString(),
        };
        return newGameMap;
    }

    getSpawnPointNumber(mapSize: number): number {
        if (mapSize === MAP_BIG_SIZE) {
            return MAP_BIG_SPAWN_POINT;
        } else if (mapSize === MAP_MEDIUM_SPAWN_POINT) {
            return MAP_MEDIUM_SPAWN_POINT;
        } else {
            return MAP_SMALL_SPAWN_POINT;
        }
    }
    // private generateUniqueId(): string {
    //     return Math.random().toString(36).substring(2) + Date.now().toString(36);
    //   }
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
