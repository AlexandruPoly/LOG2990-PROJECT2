import { GameMode, MAP_BIG_SIZE, MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT, MapSize } from 'src/const/const-game-map';
import { Coordinate } from './coordinate';
import { Tile } from './tile';

export class GameMap {
    id_: string;
    mapSize: number;
    mapGrid: Tile[][] = [];
    mapName: string;
    gameMode: string;
    mapImage: ImageBitmap | null;
    changeDate: Date;
    spawnPointNumber: number;
    objectNumber: number;
    isVisible: boolean = true;
    mapComment: string;
    spawnPointCoord: Coordinate[];
    objectCoord: Coordinate[];
    constructor(mapSize: MapSize, gameMode: GameMode) {
        this.mapSize = mapSize;
        this.gameMode = gameMode;
        this.generateGameMap();
    }
    generateGameMap() {
        this.generateNewMapGrid();
        if (this.mapSize === MAP_BIG_SIZE) {
            this.spawnPointNumber = MAP_BIG_SPAWN_POINT;
            this.objectNumber = MAP_BIG_SPAWN_POINT;
        } else if (this.mapSize === MAP_MEDIUM_SPAWN_POINT) {
            this.spawnPointNumber = MAP_MEDIUM_SPAWN_POINT;
            this.objectNumber = MAP_MEDIUM_SPAWN_POINT;
        } else {
            this.spawnPointNumber = MAP_SMALL_SPAWN_POINT;
            this.objectNumber = MAP_SMALL_SPAWN_POINT;
        }

        this.generateNewMapGrid();
    }
    generateNewMapGrid() {
        for (let i = 0; i < this.mapSize; i++) {
            this.mapGrid[i] = [];
            for (let j = 0; j < this.mapSize; j++) {
                this.mapGrid[i][j] = new Tile();
            }
        }
    }
}
