import { Injectable } from '@angular/core';
import { Coordinate } from '@app/interfaces/coordinate';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class MovementService {
    findShortestPathToTile(tiles: Tile[][], startCoord: Coordinate, targetCoord: Coordinate): Coordinate[] | null {
        const numRows = tiles.length;
        const numCols = tiles[0].length;

        // Initialize distance and previous node grids
        const dist: number[][] = Array.from({ length: numRows }, () => Array(numCols).fill(Infinity));
        const prev: (Coordinate | null)[][] = Array.from({ length: numRows }, () => Array(numCols).fill(null));

        type Node = {
            x: number;
            y: number;
            cost: number;
        };

        // Min-heap priority queue
        const heap: Node[] = [];

        const startX = startCoord.x;
        const startY = startCoord.y;
        dist[startX][startY] = 0;
        heap.push({ x: startX, y: startY, cost: 0 });

        const directions = [
            { dx: -1, dy: 0 }, // Up
            { dx: 1, dy: 0 }, // Down
            { dx: 0, dy: -1 }, // Left
            { dx: 0, dy: 1 }, // Right
        ];

        while (heap.length > 0) {
            // Sort heap to simulate a priority queue
            heap.sort((a, b) => a.cost - b.cost);
            const current = heap.shift()!;
            const { x: currentX, y: currentY, cost: currentCost } = current;

            // If we've reached the target, reconstruct the path
            if (currentX === targetCoord.x && currentY === targetCoord.y) {
                const path: Coordinate[] = [];
                let coord: Coordinate | null = { x: currentX, y: currentY };
                while (coord) {
                    path.push(coord);
                    coord = prev[coord.x][coord.y];
                }
                return path.reverse();
            }

            for (const dir of directions) {
                const newX = currentX + dir.dx;
                const newY = currentY + dir.dy;

                if (newX >= 0 && newX < numRows && newY >= 0 && newY < numCols) {
                    const neighborTile = tiles[newX][newY];
                    const moveCost = this.movementCost(neighborTile.tileType);

                    if (moveCost === Infinity) {
                        continue;
                    }

                    const newCost = currentCost + moveCost;

                    if (newCost < dist[newX][newY]) {
                        dist[newX][newY] = newCost;
                        prev[newX][newY] = { x: currentX, y: currentY };
                        heap.push({ x: newX, y: newY, cost: newCost });
                    }
                }
            }
        }

        return null;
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
}
