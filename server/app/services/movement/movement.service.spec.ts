/* eslint-disable max-lines */
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { CLOSED_DOOR, MOCK_MAP_GRID_FULL_INVALID_TILE, MOCK_TILE_1, MOCK_TILE_2 } from '@app/mocks/mock-games';
import { Character } from '@common/character';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';
import { MovementService } from './movement.service';
interface MockCharacter {
    id: string;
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

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves, false);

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

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves, false);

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
            const characterList: MockCharacter[] = [{ position: { x: 0, y: 1 }, id: '1' }];
            const maxMoves = 2;

            const result = await service.calculateReachableTilesWithPaths(
                tiles,
                startingCoordinate,
                characterList as unknown as Character[],
                maxMoves,
                false,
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

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves, false);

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

        it('should account for jetpacks', async () => {
            const tiles: Tile[][] = [
                [
                    { tileType: TileType.Wall, tileUrl: 'grass', tileCoord: { x: 0, y: 0 } },
                    { tileType: TileType.Wall, tileUrl: 'grass', tileCoord: { x: 0, y: 1 } },
                ],
                [
                    { tileType: TileType.ClosedDoor, tileUrl: 'water', tileCoord: { x: 1, y: 0 } },
                    { tileType: TileType.ClosedDoor, tileUrl: 'water', tileCoord: { x: 1, y: 1 } },
                ],
            ];

            const startingCoordinate: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [];
            const maxMoves = 2;
            const hasJetPack = true;

            const result = await service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves, hasJetPack);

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

            it('should return Infinity for default case', () => {
                const tile: Tile = { tileType: TileType.Wall, tileUrl: 'default', tileCoord: { x: 0, y: 0 } };
                expect(service.getMovementCostForTileType(tile)).toBe(Infinity);
            });
        });
    });

    describe('getFirstPossibleRespawnPosition', () => {
        it('should return the spawnPoint if the player is already on it', () => {
            const mapGrid: Tile[][] = [[]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const player = MOCK_CHARACTER_1;
            const characterList: Character[] = [];
            jest.spyOn(service, 'getItemOnTile').mockImplementation(() => '');

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, false);

            expect(result).toEqual(spawnPoint);
        });

        it('should find an adjacent position if the spawnPoint is occupied', () => {
            const player = MOCK_CHARACTER_2;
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
            const characterList: Character[] = [{ position: { x: 0, y: 0 } } as Character];

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, false);

            expect(result).toEqual({ x: 1, y: 0 });
        });
        it('should find an adjacent position if the spawnPoint is occupied and lot of tile invalid', () => {
            const player = MOCK_CHARACTER_1;
            const mapGrid = MOCK_MAP_GRID_FULL_INVALID_TILE;
            const spawnPoint: Coordinate = { x: 1, y: 1 };
            const characterList: Character[] = [{ position: { x: 1, y: 1 } } as Character];

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, false);

            expect(result).toEqual({ x: 2, y: 2 });
        });

        it('should return spawnPoint if no valid position', () => {
            const player = MOCK_CHARACTER_1;
            const mapGrid = [[CLOSED_DOOR], [CLOSED_DOOR]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [{ position: { x: 1, y: 1 } } as Character];

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, false);

            expect(result).toEqual(spawnPoint);
        });
        it('should return current positions tile is available and item is true', () => {
            const player = MOCK_CHARACTER_1;
            const mapGrid = [[CLOSED_DOOR], [CLOSED_DOOR]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [{ position: { x: 1, y: 1 } } as Character];
            jest.spyOn(service as unknown as { isCharacterOnTile: jest.Mock }, 'isCharacterOnTile').mockReturnValue(false);

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, true);

            expect(result).toEqual({ x: 0, y: 0 });
        });
        it('should return positions if current tile is not available and item is true', () => {
            const player = MOCK_CHARACTER_1;
            const mapGrid = [[MOCK_TILE_1], [MOCK_TILE_2]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [{ position: { x: 1, y: 1 } } as Character];
            jest.spyOn(service as unknown as { isCharacterOnTile: jest.Mock }, 'isCharacterOnTile').mockReturnValue(false);
            jest.spyOn(service as unknown as { movementCost: jest.Mock }, 'movementCost').mockReturnValue(1);
            jest.spyOn(service, 'getItemOnTile').mockImplementation((tile: Tile) => {
                if (tile.tileCoord.x === 0 && tile.tileCoord.y === 0) return ItemType.LightSaber;
                return '';
            });

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, true);

            expect(result).toEqual({ x: 1, y: 0 });
        });
        it('should return spawnPoint if queue is over', () => {
            const player = MOCK_CHARACTER_1;
            const mapGrid = [[MOCK_TILE_1], [MOCK_TILE_2]];
            const spawnPoint: Coordinate = { x: 0, y: 0 };
            const characterList: Character[] = [{ position: { x: 1, y: 1 } } as Character];
            jest.spyOn(service as unknown as { isCharacterOnTile: jest.Mock }, 'isCharacterOnTile').mockReturnValue(false);
            jest.spyOn(service as unknown as { movementCost: jest.Mock }, 'movementCost').mockReturnValue(1);
            jest.spyOn(service, 'getItemOnTile').mockReturnValue(ItemType.Helmet);

            const result = service.getFirstAvailableTile(mapGrid, spawnPoint, player, characterList, true);

            expect(result).toEqual(spawnPoint);
        });
    });
    describe('fallOnIce', () => {
        it('should return true if the tile is Ice and random value is less than FALL_ON_ICE_CHANCE', () => {
            const randomValue = 0.09;
            jest.spyOn(Math, 'random').mockReturnValue(randomValue);
            const result = service.fallOnIce(TileType.Ice);
            expect(result).toBe(true);
        });

        it('should return false if the tile is Ice and random value is greater than or equal to FALL_ON_ICE_CHANCE', () => {
            const randomValue = 0.9;
            jest.spyOn(Math, 'random').mockReturnValue(randomValue);
            const result = service.fallOnIce(TileType.Ice);
            expect(result).toBe(false);
        });

        it('should return false if the tile is not Ice', () => {
            const result = service.fallOnIce(TileType.Ground);
            expect(result).toBe(false);
        });
    });

    describe('getReachableTilePath', () => {
        it('should return the correct path for a given destination', () => {
            const possibleMoves: ReachableTileInfo[] = [
                { coordinate: { x: 0, y: 0 }, cost: 0, path: [{ x: 0, y: 0 }] },
                {
                    coordinate: { x: 0, y: 1 },
                    cost: 1,
                    path: [
                        { x: 0, y: 0 },
                        { x: 0, y: 1 },
                    ],
                },
                {
                    coordinate: { x: 1, y: 1 },
                    cost: 2,
                    path: [
                        { x: 0, y: 0 },
                        { x: 0, y: 1 },
                        { x: 1, y: 1 },
                    ],
                },
            ];
            const destination: Coordinate = { x: 1, y: 1 };
            const result = service.getReachableTilePath(possibleMoves, destination);
            expect(result).toEqual(possibleMoves[2]);
        });

        it('should return undefined if the destination is not in possible moves', () => {
            const possibleMoves: ReachableTileInfo[] = [
                { coordinate: { x: 0, y: 0 }, cost: 0, path: [{ x: 0, y: 0 }] },
                {
                    coordinate: { x: 0, y: 1 },
                    cost: 1,
                    path: [
                        { x: 0, y: 0 },
                        { x: 0, y: 1 },
                    ],
                },
            ];
            const destination: Coordinate = { x: 1, y: 1 };
            const result = service.getReachableTilePath(possibleMoves, destination);
            expect(result).toBeUndefined();
        });
        it("should return '' if ItemType is SpawnPoint", () => {
            const tile: Tile = { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 }, itemType: ItemType.SpawnPoint };
            const result = service.getItemOnTile(tile);
            expect(result).toBe('');
        });
        it('should return itemType if ItemType is not SpawnPoint', () => {
            const itemType = 'itemType';
            const tile: Tile = { tileType: TileType.Ground, tileUrl: 'grass', tileCoord: { x: 0, y: 0 }, itemType };
            const result = service.getItemOnTile(tile);
            expect(result).toBe(itemType);
        });
    });
});
