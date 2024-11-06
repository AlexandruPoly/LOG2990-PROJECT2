import { Character } from '@common/character';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Tile } from '@common/tile';
import { MovementService } from './movement.service';

interface MockCharacter {
    position: Coordinate;
}

describe('MovementService', () => {
    let service: MovementService;

    beforeEach(() => {
        service = new MovementService();
    });

    describe('calculateReachableTilesWithPaths', () => {
        it('should calculate reachable tiles with corresponding paths', async () => {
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
            const characterList: Character[] = [];
            const maxMoves = 4;

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves);

            const expectedNumberOfTiles = 7;
            expect(result.length).toBe(expectedNumberOfTiles);

            const expectedCoordinates = [
                { x: 0, y: 0 },
                { x: 0, y: 1 },
                { x: 0, y: 2 },
                { x: 1, y: 0 },
                { x: 1, y: 1 },
                { x: 1, y: 2 },
                { x: 2, y: 1 },
            ];

            for (const coord of expectedCoordinates) {
                const tileInfo = result.find((r) => r.coordinate.x === coord.x && r.coordinate.y === coord.y);
                expect(tileInfo).toBeDefined();
            }

            const targetCoord = { x: 2, y: 1 };
            const tileData = result.find((r) => r.coordinate.x === targetCoord.x && r.coordinate.y === targetCoord.y);
            expect(tileData).toBeDefined();
            expect(tileData?.cost).toBeLessThanOrEqual(maxMoves);

            const expectedPath: Coordinate[] = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 1, y: 1 },
                { x: 2, y: 1 },
            ];

            expect(tileData?.path).toEqual(expectedPath);
        });

        it('should calculate reachable tiles with corresponding paths and dosent go over the max moves', async () => {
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
            const characterList: Character[] = [];
            const maxMoves = 1;

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves);

            const expectedNumberOfTiles = 3;
            expect(result.length).toBe(expectedNumberOfTiles);

            const expectedCoordinates = [
                { x: 0, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 0 },
            ];

            for (const coord of expectedCoordinates) {
                const tileInfo = result.find((r) => r.coordinate.x === coord.x && r.coordinate.y === coord.y);
                expect(tileInfo).toBeDefined();
            }

            const targetCoord = { x: 0, y: 1 };
            const tileData = result.find((r) => r.coordinate.x === targetCoord.x && r.coordinate.y === targetCoord.y);
            expect(tileData).toBeDefined();
            expect(tileData?.cost).toBeLessThanOrEqual(maxMoves);

            const expectedPath: Coordinate[] = [
                { x: 0, y: 0 },
                { x: 0, y: 1 },
            ];

            expect(tileData?.path).toEqual(expectedPath);
        });

        it('should account for characters on tiles', async () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 1, y: 1 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const characterList: MockCharacter[] = [{ position: { x: 0, y: 1 } }];
            const maxMoves = 2;

            const result = await service.calculateReachableTilesWithPaths(
                tiles,
                startingCoordinate,
                characterList as unknown as Character[],
                maxMoves,
            );

            const blockedTile = result.find((r) => r.coordinate.x === 0 && r.coordinate.y === 1);
            expect(blockedTile).toBeUndefined();

            const accessibleTiles = [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 1, y: 1 },
            ];

            for (const coord of accessibleTiles) {
                const tileInfo = result.find((r) => r.coordinate.x === coord.x && r.coordinate.y === coord.y);
                expect(tileInfo).toBeDefined();
            }
        });

        it('should stop paths when maximum cost is reached', async () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 0, y: 2 } },
                ],
                [
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 1 } },
                    { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 1, y: 2 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [];
            const maxMoves = 3;

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves);

            const inaccessibleTile = result.find((r) => r.coordinate.x === 1 && r.coordinate.y === 2);
            expect(inaccessibleTile).toBeUndefined();

            const accessibleTiles = [
                { x: 0, y: 0 },
                { x: 0, y: 1 },
                { x: 1, y: 0 },
                { x: 1, y: 1 },
            ];

            for (const coord of accessibleTiles) {
                const tileInfo = result.find((r) => r.coordinate.x === coord.x && r.coordinate.y === coord.y);
                expect(tileInfo).toBeDefined();
            }
        });

        describe('getMovementCostForTileType', () => {
            it('should return 0 for Ice tiles', () => {
                const tile: Tile = { tileType: TileType.Ice, tileUrl: 'ice', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(0);
            });

            it('should return 2 for Water tiles', () => {
                const tile: Tile = { tileType: TileType.Water, tileUrl: 'water', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(2);
            });

            it('should return 1 for Ground tiles', () => {
                const tile: Tile = { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(1);
            });

            it('should return 1 for OpenedDoor tiles', () => {
                const tile: Tile = { tileType: TileType.OpenedDoor, tileUrl: 'door', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(1);
            });

            it('should return 1 for default case', () => {
                const tile: Tile = { tileType: TileType.default, tileUrl: 'default', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(1);
            });
        });
    });

    describe('getFirstPossibleRespawnPosition', () => {
        it('devrait retourner le spawnPoint si le joueur est déjà dessus', () => {
            const mapGrid: Tile[][] = [];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const playerPosition: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [];

            const result = service.getFirstPossibleRespawnPosition(mapGrid, spawnPoint, playerPosition, characterList);

            expect(result).toEqual(spawnPoint);
        });

        it("devrait retourner le spawnPoint s'il n'y a pas de personnage dessus", () => {
            const mapGrid: Tile[][] = [];
            const spawnPoint: Coordinate = { x: 1, y: 1 };
            const playerPosition: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [];

            const result = service.getFirstPossibleRespawnPosition(mapGrid, spawnPoint, playerPosition, characterList);

            expect(result).toEqual(spawnPoint);
        });

        it('devrait trouver une position adjacente si le spawnPoint est occupé', () => {
            const mapGrid: Tile[][] = [
                [
                    { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 1 } },
                ],
                [
                    { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 1 } },
                ],
            ];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const playerPosition: Coordinate = { x: 2, y: 2 };
            const characterList: Character[] = [{ position: { x: 0, y: 0 } } as Character];

            const result = service.getFirstPossibleRespawnPosition(mapGrid, spawnPoint, playerPosition, characterList);

            expect(result).toEqual({ x: 1, y: 0 });
        });

        it("devrait retourner le spawnPoint si aucune position adjacente n'est disponible", () => {
            const mapGrid: Tile[][] = [[{ tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 0 } }]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const playerPosition: Coordinate = { x: 1, y: 1 };
            const characterList: Character[] = [{ position: { x: 0, y: 0 } } as Character];

            const result = service.getFirstPossibleRespawnPosition(mapGrid, spawnPoint, playerPosition, characterList);

            expect(result).toEqual(spawnPoint);
        });
    });
});
