import { TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { CLOSED_DOOR_URL, GROUND_URL, ICE_URL, OPENED_DOOR_URL, TileType, WALL_URL, WATER_URL } from 'src/const/const-tile';
import { TileService } from './tile.service';

describe('TileService', () => {
    let service: TileService;
    let tile: Tile;
    let coord: Coordinate;
    let tileType: TileType;
    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(TileService);
        coord = { x: 1, y: 1 };
        tileType = TileType.Ground;
        tile = service.createTile(tileType, coord);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should create a tile with the correct properties', () => {
        expect(tile.tileType).toBe(tileType);
        expect(tile.tileCoord).toEqual(coord);
        expect(tile.tileUrl).toBe(GROUND_URL);
    });

    it('should return the correct URL for Ice tile type', () => {
        const url = service.getTileUrl(TileType.Ice);
        expect(url).toBe(ICE_URL);
    });

    it('should return the correct URL for Ground tile type', () => {
        const url = service.getTileUrl(TileType.Ground);
        expect(url).toBe(GROUND_URL);
    });

    it('should return the correct URL for Wall tile type', () => {
        const url = service.getTileUrl(TileType.Wall);
        expect(url).toBe(WALL_URL);
    });

    it('should return the correct URL for Water tile type', () => {
        const url = service.getTileUrl(TileType.Water);
        expect(url).toBe(WATER_URL);
    });

    it('should return the correct URL for Closed Door tile type', () => {
        const url = service.getTileUrl(TileType.ClosedDoor);
        expect(url).toBe(CLOSED_DOOR_URL);
    });

    it('should return the correct URL for Opened Door tile type', () => {
        const url = service.getTileUrl(TileType.OpenedDoor);
        expect(url).toBe(OPENED_DOOR_URL);
    });
    it('should change tile type and URL correctly', () => {
        service.changeTileType(tile, TileType.Water);
        expect(tile.tileType).toBe(TileType.Water);
        expect(tile.tileUrl).toBe(WATER_URL);
    });

    it('should change Closed Door tile to Opened Door tile correctly', () => {
        const closedDoorTile = service.createTile(TileType.ClosedDoor, coord);
        service.changeTileType(closedDoorTile, TileType.ClosedDoor);
        expect(closedDoorTile.tileType).toBe(TileType.OpenedDoor);
        expect(closedDoorTile.tileUrl).toBe(OPENED_DOOR_URL);
    });
});
