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
        it('devrait calculer les tuiles accessibles avec les chemins correspondants', () => {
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

            const result = service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves);

            // Vérifier le nombre de tuiles accessibles
            const expectedNumberOfTiles = 7;
            expect(result.length).toBe(expectedNumberOfTiles);

            // Vérifier que les tuiles attendues sont présentes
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

            // Vérifier les coûts et les chemins pour une tuile spécifique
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

        it('devrait tenir compte des personnages sur les tuiles', () => {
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

            const result = service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList as unknown as Character[], maxMoves);

            // Vérifier que la tuile avec le personnage est exclue
            const blockedTile = result.find((r) => r.coordinate.x === 0 && r.coordinate.y === 1);
            expect(blockedTile).toBeUndefined();

            // Vérifier que les autres tuiles sont accessibles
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

        it('devrait arrêter les chemins lorsque le coût maximal est atteint', () => {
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

            const result = service.calculateReachableTilesWithPaths(tiles, startingCoordinate, characterList, maxMoves);

            // Vérifier que les tuiles hors du coût maximal ne sont pas accessibles
            const inaccessibleTile = result.find((r) => r.coordinate.x === 1 && r.coordinate.y === 2);
            expect(inaccessibleTile).toBeUndefined();

            // Vérifier que les tuiles dans les limites du coût sont accessibles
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
    });
});
