import { TestBed } from '@angular/core/testing';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { CLOSED_DOOR_URL, GROUND_URL, ICE_URL, OPENED_DOOR_URL, TileType, WALL_URL, WATER_URL } from 'src/const/const-tile';
import { TileService } from './tile.service';

describe('TileService', () => {
    let service: TileService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(TileService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should create a tile with the correct properties', () => {
        const coord: Coordinate = { x: 1, y: 1 };
        const tileType = TileType.Ground;
        const tile: Tile = service.createTile(tileType, coord);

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
        const tile: Tile = { tileCoord: { x: 1, y: 1 }, tileType: TileType.Ground, tileUrl: GROUND_URL };
        const updatedTile = service.changeTileType(tile, TileType.Water);
        expect(updatedTile.tileType).toBe(TileType.Water);
        expect(updatedTile.tileUrl).toBe(WATER_URL);
    });
    it('should change tile type closedDoor to OpenedDoor if closed door is used on closed door', () => {
        const tile: Tile = { tileCoord: { x: 1, y: 1 }, tileType: TileType.ClosedDoor, tileUrl: GROUND_URL };

        const updatedTile = service.changeTileType(tile, TileType.ClosedDoor);
        expect(updatedTile.tileType).toBe(TileType.OpenedDoor);
        expect(updatedTile.tileUrl).toBe(OPENED_DOOR_URL);
    });
});
