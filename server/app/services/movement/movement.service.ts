import { DIRECTIONS } from '@app/const/const-values';
import { Character } from '@common/character';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MovementService {
    // Use a djikstra Algorithm
    async calculateReachableTilesWithPaths(
        tiles: Tile[][],
        startingCoordinate: Coordinate,
        characterList: Character[],
        maxMoves: number,
    ): Promise<ReachableTileInfo[]> {
        const numRows = tiles.length;
        const numCols = tiles[0].length;

        const dist: number[][] = Array.from({ length: numRows }, () => Array(numCols).fill(Infinity));
        const prev: (Coordinate | null)[][] = Array.from({ length: numRows }, () => Array(numCols).fill(null));

        type Node = {
            row: number;
            col: number;
            cost: number;
        };

        const heap: Node[] = [];

        const startRow = startingCoordinate.x;
        const startCol = startingCoordinate.y;
        dist[startRow][startCol] = 0;
        heap.push({ row: startRow, col: startCol, cost: 0 });

        const directions = DIRECTIONS;

        while (heap.length > 0) {
            heap.sort((a, b) => a.cost - b.cost);
            const current = heap.shift();
            if (!current) continue;
            const { row: currentRow, col: currentCol, cost: currentCost } = current;

            if (currentCost > maxMoves) {
                continue;
            }

            for (const dir of directions) {
                const newRow = currentRow + dir.row;
                const newCol = currentCol + dir.col;

                if (newRow >= 0 && newRow < numRows && newCol >= 0 && newCol < numCols) {
                    const neighborTile = tiles[newRow][newCol];
                    const moveCost = this.movementCost(neighborTile.tileType);

                    if (moveCost === Infinity || this.isCharacterOnTile(characterList, { x: newRow, y: newCol })) {
                        continue;
                    }

                    const newCost = currentCost + moveCost;

                    if (newCost <= maxMoves && newCost < dist[newRow][newCol]) {
                        dist[newRow][newCol] = newCost;
                        prev[newRow][newCol] = { x: currentRow, y: currentCol };
                        heap.push({ row: newRow, col: newCol, cost: newCost });
                    }
                }
            }
        }
        return this.findReachableTiles(dist, maxMoves, prev, tiles);
    }

    getMovementCostForTileType(tile: Tile) {
        switch (tile.tileType) {
            case TileType.Ice:
                return 0;
            case TileType.Water:
                return 2;
            case TileType.Ground:
                return 1;
            case TileType.OpenedDoor:
                return 1;
            default:
                return 1;
        }
    }
    getFirstPossibleRespawnPosition(mapGrid: Tile[][], spawnPoint: Coordinate, playerPosition: Coordinate, characterList: Character[]) {
        if (playerPosition === spawnPoint || !this.isCharacterOnTile(characterList, spawnPoint)) return spawnPoint;
        const directions = DIRECTIONS;
        const queue = [{ x: spawnPoint.x, y: spawnPoint.y }];
        const visited = new Set<string>([`${spawnPoint.x},${spawnPoint.y}`]);

        while (queue.length > 0) {
            const { x, y } = queue.shift();
            for (const dir of directions) {
                const newRow = x + dir.row;
                const newCol = y + dir.col;
                if (newRow >= 0 && newRow < mapGrid.length && newCol >= 0 && newCol < mapGrid[0].length) {
                    const neighborTile = mapGrid[newRow][newCol];
                    const moveCost = this.movementCost(neighborTile.tileType);
                    if (neighborTile.tileType === TileType.Ground) {
                        if (moveCost >= 0 && !this.isCharacterOnTile(characterList, { x: newRow, y: newCol })) {
                            return { x: newRow, y: newCol };
                        }
                        visited.add(`${newRow},${newCol}`);
                        queue.push({ x: newRow, y: newCol });
                    }
                }
            }
        }
        return spawnPoint;
    }
    private findReachableTiles(dist: number[][], maxMoves: number, prev: Coordinate[][], tiles: Tile[][]): ReachableTileInfo[] {
        const reachableTiles: ReachableTileInfo[] = [];
        const numCols = tiles[0].length;
        const numRows = tiles.length;

        for (let row = 0; row < numRows; row++) {
            for (let col = 0; col < numCols; col++) {
                const cost = dist[row][col];
                if (cost <= maxMoves) {
                    const path: Coordinate[] = [];
                    let currCoord: Coordinate | null = { x: row, y: col };
                    while (currCoord) {
                        path.unshift(currCoord);
                        currCoord = prev[currCoord.x][currCoord.y];
                    }
                    reachableTiles.push({
                        coordinate: { x: row, y: col },
                        cost,
                        path,
                    });
                }
            }
        }
        return reachableTiles;
    }

    private movementCost(tileType: number): number {
        if (tileType < 0) {
            return Infinity;
        }
        if (tileType === TileType.OpenedDoor) {
            return 1;
        }
        return tileType;
    }

    private isCharacterOnTile(characters: Character[], coordinate: Coordinate): boolean {
        for (const character of characters) {
            if (character.position.x === coordinate.x && character.position.y === coordinate.y) {
                return true;
            }
        }
        return false;
    }
}
