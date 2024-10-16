import { TileType } from '@app/const/const-tile';
import { Injectable } from '@nestjs/common';
import { Coordinate } from 'app/interfaces/coordinate';
import { Tile } from 'app/interfaces/tile';

@Injectable()
export class MovementService {

    //Use a djikstra Algorithm
    calculatePossibleMoves(tiles: Tile[][], startingCoordinate: Coordinate, maxMoves: number): Tile[] {
        const numRows = tiles.length;
        const numCols = tiles[0].length;

        const dist: number[][] = Array.from({ length: numRows }, () => Array(numCols).fill(Infinity));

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

        const directions = [
            { row: -1, col: 0 },
            { row: 1, col: 0 },
            { row: 0, col: -1 },
            { row: 0, col: 1 },
        ];


        while (heap.length > 0) {
            heap.sort((a, b) => a.cost - b.cost);
            const current = heap.shift()!;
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

                    if (moveCost === Infinity) {
                        continue;
                    }

                    const newCost = currentCost + moveCost;

                    if (newCost < dist[newRow][newCol] && newCost <= maxMoves) {
                        dist[newRow][newCol] = newCost;
                        heap.push({ row: newRow, col: newCol, cost: newCost });
                    }
                }
            }
        }

        const reachableTiles: Tile[] = [];
        for (let i = 0; i < numRows; i++) {
            for (let j = 0; j < numCols; j++) {
                if (dist[i][j] <= maxMoves) {
                    reachableTiles.push(tiles[i][j]);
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
    };
}
