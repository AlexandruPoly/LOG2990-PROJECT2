import { GameMode, MAP_BIG_SIZE, MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT } from 'src/const/const-game-map';

import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';
import { TileService } from './tile.service';

@Injectable({
    providedIn: 'root',
})
export class GameMapService {
    constructor(private tileService: TileService) {}
    createGameMap(mapSize: number, gameMode: GameMode): GameMap {
        const newGameMap: GameMap = {
            mapSize,
            mapGrid: this.generateMapGrid(mapSize),
            mapName: 'Allo',
            gameMode,
            mapImage: null,
            spawnPointNumber: this.getSpawnPointNumber(mapSize),
            objectNumber: this.getSpawnPointNumber(mapSize),
            isVisible: true,
            mapComment: 'Allo',
            spawnPointCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
            objectCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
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
