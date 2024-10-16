import { TileType } from '../const/const-tile';
import { Coordinate } from '../interfaces/coordinate';
import { Tile } from '../interfaces/tile';
import { MovementService } from './movement.service';

describe('MovementService', () => {
    let service: MovementService;

    beforeEach(() => {
        service = new MovementService();
    });

    describe('calculatePossibleMoves', () => {
        it('should calculate possible moves', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Wall, tileUrl: 'wall', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.OpenedDoor, tileUrl: 'door', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.ClosedDoor, tileUrl: 'door', tileCoord: { x: 2, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 1;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(3);

            const expectedTiles = [
                tiles[0][0], // Starting tile at (0,0)
                tiles[0][1], // Tile at (0,1)
                tiles[1][0], // Tile at (1,0)
            ];

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('should calculate possible moves with maxMoves greater than 1', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Wall, tileUrl: 'wall', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.OpenedDoor, tileUrl: 'door', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.ClosedDoor, tileUrl: 'door', tileCoord: { x: 2, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 3;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(7);

            const expectedTiles = [tiles[0][0], tiles[0][1], tiles[0][2], tiles[1][0], tiles[1][1], tiles[1][2], tiles[2][1]];

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('should handle grids with cycles correctly', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 2 } },
                ],
            ];



            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 4;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(9);

            const expectedTiles = tiles.flat();

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('should handle grids with cycles correctly', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 2 } },
                ],
            ];



            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 3;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(8);

            const expectedTiles = [tiles[0][0], tiles[0][1], tiles[0][2], tiles[1][0], tiles[1][1], tiles[1][2], tiles[2][0], tiles[2][1]];

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('should handle wall and closedDoor', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Wall, tileUrl: 'wall', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Wall, tileUrl: 'wall', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.ClosedDoor, tileUrl: 'door', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 2, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 8;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(3);

            const expectedTiles = [tiles[0][0], tiles[0][1], tiles[0][2]];

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('sould handle ice', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 2, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 0;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);

            expect(result).toHaveLength(9);

            const expectedTiles = tiles.flat();

            expect(result).toEqual(expect.arrayContaining(expectedTiles));
        });

        it('should handle water', () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 2 } },
                ],
                [
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 2, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 2, y: 1 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 2, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const maxMoves = 6;

            const result = service.calculatePossibleMoves(tiles, startingCoordinate, maxMoves);
            expect(result).toHaveLength(8);
        });
    });
});
