import { DIRECTIONS, FALL_ON_ICE_CHANCE, PERCENT } from '@app/const/const-values';
import { Character } from '@common/character';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { Tile } from '@common/tile';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MovementService {
    async calculateReachableTilesWithPaths(
        tiles: Tile[][],
        startingCoordinate: Coordinate,
        characterList: Character[],
        maxMoves: number,
        hasJetPack: boolean,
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
            const { row: currentRow, col: currentCol, cost: currentCost } = current;

            for (const dir of directions) {
                const newRow = currentRow + dir.row;
                const newCol = currentCol + dir.col;

                if (this.testValidCoordinate({ x: newRow, y: newCol }, numRows, numCols)) {
                    const neighborTile = tiles[newRow][newCol];
                    let moveCost = this.movementCost(neighborTile.tileType);

                    if (moveCost === Infinity && hasJetPack) moveCost = 1;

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
                return Infinity;
        }
    }

    getFirstAvailableTile(mapGrid: Tile[][], spawnPoint: Coordinate, player: Character, characterList: Character[], item: boolean): Coordinate {
        if (this.isFirstPositionAvailable(mapGrid, spawnPoint, player, characterList, item)) return spawnPoint;
        const directions = DIRECTIONS;
        const queue: Coordinate[] = [{ ...spawnPoint }];
        const visited = new Set<string>([]);
        while (queue.length > 0) {
            const current = queue.shift() as Coordinate;
            for (const dir of directions) {
                const newX = current.x + dir.row;
                const newY = current.y + dir.col;
                if (!this.testValidCoordinate({ x: newX, y: newY }, mapGrid.length, mapGrid[0].length)) {
                    continue;
                }
                const key = `${newX},${newY}`;
                if (visited.has(key)) {
                    continue;
                }
                visited.add(key);
                const moveCost = this.movementCost(mapGrid[newX][newY].tileType);
                if (moveCost !== Infinity && !this.isCharacterOnTile(characterList, { x: newX, y: newY }, player.id)) {
                    if (item) {
                        if (this.getItemOnTile(mapGrid[newX][newY]) === '') {
                            return { x: newX, y: newY };
                        }
                    } else {
                        return { x: newX, y: newY };
                    }
                }
                queue.push({ x: newX, y: newY });
            }
        }
        return spawnPoint;
    }
    isFirstPositionAvailable(mapGrid: Tile[][], spawnPoint: Coordinate, player: Character, characterList: Character[], item: boolean): Coordinate {
        const itemOnTile = this.getItemOnTile(mapGrid[spawnPoint.x][spawnPoint.y]);
        if (
            ((player.position.x === spawnPoint.x && player.position.y === spawnPoint.y) ||
                !this.isCharacterOnTile(characterList, spawnPoint, player.id)) &&
            !item
        ) {
            return spawnPoint;
        } else if (!itemOnTile && item && !this.isCharacterOnTile(characterList, spawnPoint)) {
            return spawnPoint;
        }
        return undefined;
    }
    fallOnIce(tileType: TileType): boolean {
        if (tileType === TileType.Ice) {
            return Math.floor(PERCENT * Math.random()) < FALL_ON_ICE_CHANCE;
        }
        return false;
    }

    getItemOnTile(tile: Tile): string {
        if (tile.itemType && tile.itemType !== ItemType.SpawnPoint) {
            return tile.itemType;
        }
        return '';
    }

    getReachableTilePath(possibleMoves: ReachableTileInfo[], destination: Coordinate): ReachableTileInfo | undefined {
        return possibleMoves.find((path) => path.coordinate.x === destination.x && path.coordinate.y === destination.y);
    }
    testValidCoordinate(coordinate: Coordinate, numRows: number, numCols: number): boolean {
        return coordinate.x >= 0 && coordinate.x < numRows && coordinate.y >= 0 && coordinate.y < numCols;
    }

    isTileAvailable(tile: Tile, coordinate: Coordinate, characterList: Character[]): boolean {
        const isItemOnTile: boolean = this.getItemOnTile(tile) !== '';
        const isTileUseable: boolean = this.movementCost(tile.tileType) !== Infinity;
        return isTileUseable && !isItemOnTile && !this.isCharacterOnTile(characterList, coordinate);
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

    private isCharacterOnTile(characters: Character[], coordinate: Coordinate, playerId?: string): boolean {
        for (const character of characters) {
            if (character.position.x === coordinate.x && character.position.y === coordinate.y && character.id !== playerId) {
                return true;
            }
        }
        return false;
    }
}
