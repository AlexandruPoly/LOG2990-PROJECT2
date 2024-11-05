import { Injectable } from '@nestjs/common';
import { DIRECTIONS } from '@app/const/const-values';
import { Character } from '@common/character';
import { TileType, ICE_MOVE_COST, WATER_MOVE_COST, GROUND_MOVE_COST } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';

@Injectable()
export class MovementService {
    async calculateReachableTilesWithPaths(tiles: Tile[][], startingCoordinate: Coordinate, characterList: Character[],maxMoves: number): Promise<ReachableTileInfo[]> {
        const { dist, prev } = this.initializeGridData(tiles);
        const heap: { row: number; col: number; cost: number }[] = [{ row: startingCoordinate.x, col: startingCoordinate.y, cost: 0 }];

        dist[startingCoordinate.x][startingCoordinate.y] = 0;

        while (heap.length > 0) {
            const current = heap.shift();
            if (!current || current.cost > maxMoves) continue;

            const { row, col, cost } = current;

            for (const dir of DIRECTIONS) {
                const newRow = row + dir.row;
                const newCol = col + dir.col;
                
                if (this.isInBounds(newRow, newCol, tiles)) {
                    const neighborTile = tiles[newRow][newCol];
                    const moveCost = this.getMovementCostForTileType(neighborTile);

                    if (moveCost === Infinity || this.isTileOccupiedByCharacter(characterList, { x: newRow, y: newCol })) continue;

                    const newCost = cost + moveCost;
                    if (newCost <= maxMoves && newCost < dist[newRow][newCol]) {
                        dist[newRow][newCol] = newCost;
                        prev[newRow][newCol] = { x: row, y: col };
                        heap.push({ row: newRow, col: newCol, cost: newCost });
                    }
                }
            }
            heap.sort((a, b) => a.cost - b.cost);
        }

        return this.collectReachableTiles(dist, maxMoves, prev, tiles);
    }

    private initializeGridData(tiles: Tile[][]) {
        const numRows = tiles.length;
        const numCols = tiles[0].length;
        const dist: number[][] = Array.from({ length: numRows }, () => Array(numCols).fill(Infinity));
        const prev: (Coordinate | null)[][] = Array.from({ length: numRows }, () => Array(numCols).fill(null));
        return { dist, prev };
    }

    private isInBounds(row: number, col: number, tiles: Tile[][]): boolean {
        return row >= 0 && row < tiles.length && col >= 0 && col < tiles[0].length;
    }

    private collectReachableTiles(dist: number[][], maxMoves: number, prev: (Coordinate | null)[][], tiles: Tile[][]): ReachableTileInfo[] {
        const reachableTiles: ReachableTileInfo[] = [];
        for (let row = 0; row < tiles.length; row++) {
            for (let col = 0; col < tiles[0].length; col++) {
                const cost = dist[row][col];
                if (cost <= maxMoves) {
                    reachableTiles.push({
                        coordinate: { x: row, y: col },
                        cost,
                        path: this.buildPath(row, col, prev),
                    });
                }
            }
        }
        return reachableTiles;
    }

    private buildPath(row: number, col: number, prev: (Coordinate | null)[][]): Coordinate[] {
        const path: Coordinate[] = [];
        let curr: Coordinate | null = { x: row, y: col };
        while (curr) {
            path.unshift(curr);
            curr = prev[curr.x][curr.y];
        }
        return path;
    }

    getMovementCostForTileType(tile: Tile): number {
        const movementCosts: { [key in TileType]?: number } = {
            [TileType.Ice]: ICE_MOVE_COST,
            [TileType.Water]: WATER_MOVE_COST,
            [TileType.Ground]: GROUND_MOVE_COST,
            [TileType.OpenedDoor]: GROUND_MOVE_COST,
        };
        return movementCosts[tile.tileType] ?? GROUND_MOVE_COST;
    }

    private isTileOccupiedByCharacter(characterList: Character[], coordinate: Coordinate): boolean {
        return characterList.some(character => character.position.x === coordinate.x && character.position.y === coordinate.y);
    }
}
