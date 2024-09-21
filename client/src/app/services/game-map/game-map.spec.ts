import { TestBed } from '@angular/core/testing';
import { GameMap } from '@app/interfaces/game-map';
import {
    GameMode,
    MAP_BIG_SIZE,
    MAP_BIG_SPAWN_POINT,
    MAP_MEDIUM_SIZE,
    MAP_MEDIUM_SPAWN_POINT,
    MAP_SMALL_SIZE,
    MAP_SMALL_SPAWN_POINT,
} from 'src/const/const-game-map';
import { GameMapService } from './game-map.service';

describe('GameMapService', () => {
    let service: GameMapService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(GameMapService);
    });
    it('should create a game map with the correct properties', () => {
        const mapSize = MAP_BIG_SIZE;
        const gameMode = GameMode.Classic;
        const gameMap: GameMap = service.createGameMap(mapSize, gameMode);

        expect(gameMap.mapSize).toBe(mapSize);
        expect(gameMap.mapGrid.length).toBe(mapSize);
        expect(gameMap.mapGrid[0].length).toBe(mapSize);
        expect(gameMap.mapName).toBe('');
        expect(gameMap.gameMode).toBe(gameMode);
        expect(gameMap.mapImage).toBeNull();
        expect(gameMap.spawnPointNumber).toBe(MAP_BIG_SPAWN_POINT);
        expect(gameMap.objectNumber).toBe(MAP_BIG_SPAWN_POINT);
        expect(gameMap.isVisible).toBeFalse();
        expect(gameMap.mapComment).toBe('');
        expect(gameMap.spawnPointCoord).toEqual([]);
        expect(gameMap.objectCoord).toEqual([]);
        expect(gameMap.lastModified).toBe(new Date().toDateString());
    });
    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return correct spawn point number for big map size', () => {
        const spawnPointNumber = service.getSpawnPointNumber(MAP_BIG_SIZE);
        expect(spawnPointNumber).toBe(MAP_BIG_SPAWN_POINT);
    });

    it('should return correct spawn point number for medium map size', () => {
        const spawnPointNumber = service.getSpawnPointNumber(MAP_MEDIUM_SIZE);
        expect(spawnPointNumber).toBe(MAP_MEDIUM_SPAWN_POINT);
    });

    it('should return correct spawn point number for small map size', () => {
        const spawnPointNumber = service.getSpawnPointNumber(MAP_SMALL_SIZE);
        expect(spawnPointNumber).toBe(MAP_SMALL_SPAWN_POINT);
    });

    it('should generate a map grid with the correct size', () => {
        const mapSize = MAP_BIG_SIZE;
        const grid = service['generateMapGrid'](mapSize); // Accessing private method for testing
        expect(grid.length).toBe(mapSize);
        expect(grid[0].length).toBe(mapSize);
    });

    it('should generate a map grid with Tile objects', () => {
        const mapSize = MAP_BIG_SIZE;
        const grid = service['generateMapGrid'](mapSize); // Accessing private method for testing
        for (const row of grid) {
            for (const tile of row) {
                expect(tile).toBeTruthy();
                expect(tile.tileCoord).toBeDefined();
                expect(tile.tileType).toBeDefined();
                expect(tile.tileUrl).toBeDefined();
            }
        }
    });
});
