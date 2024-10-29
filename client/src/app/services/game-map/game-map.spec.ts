import { TestBed } from '@angular/core/testing';
import { GameMap } from '@app/interfaces/game-map';
import { GameMode, MapSize } from 'src/const/const-game-map';
import { GameMapService } from './game-map.service';

describe('GameMapService', () => {
    let service: GameMapService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(GameMapService);
    });
    it('should create a game map with the correct properties', () => {
        const mapSize = MapSize.BigSizeMap;
        const gameMode = GameMode.Classic;
        const gameMap: GameMap = service.createGameMap(mapSize, gameMode);

        expect(gameMap.mapSize).toBe(mapSize);
        expect(gameMap.mapGrid.length).toBe(mapSize);
        expect(gameMap.mapGrid[0].length).toBe(mapSize);
        expect(gameMap.mapName).toBe('');
        expect(gameMap.gameMode).toBe(gameMode);
        expect(gameMap.mapImage).toBeNull();
        expect(gameMap.isVisible).toBeFalse();
        expect(gameMap.mapComment).toBe('');
        expect(gameMap.lastModified).toBe(new Date().toDateString());
    });
    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should generate a map grid with the correct size', () => {
        const mapSize = MapSize.BigSizeMap;
        const grid = service['generateMapGrid'](mapSize);
        expect(grid.length).toBe(mapSize);
        expect(grid[0].length).toBe(mapSize);
    });

    it('should generate a map grid with Tile objects', () => {
        const mapSize = MapSize.BigSizeMap;
        const grid = service['generateMapGrid'](mapSize);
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
