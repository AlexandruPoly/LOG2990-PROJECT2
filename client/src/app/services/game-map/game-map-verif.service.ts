import { Injectable } from '@angular/core';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})

export class GameMapVerifService {
    constructor() {}

    verifyAllTilesAreAccessible(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;
        const visited = Array.from({ length: rows }, () => Array(cols).fill(false));

        //Trouver la case de départ
        let startRow = -1;
        let startCol = -1;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType !== TileType.Wall) {
                    startRow = r;
                    startCol = c;
                    break;
                }
            }
            if (startRow !== -1) break;
        }
        
        //Vérifie si que des murs
        if (startRow === -1) return false;

        //DFS 
        this.dfs(mapGrid, startRow, startCol, visited);

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType !== TileType.Wall && !visited[r][c]) {
                    return false;
                }
            }
        }

        return true;
        
    }

    private dfs(mapGrid: Tile[][], row: number, col: number, visited: boolean[][]): void {
        const rows = mapGrid.length;
        const cols = mapGrid[0].length;
        const directions = [
            [0, 1], // droit
            [1, 0], // bas
            [0, -1], // gauche
            [-1, 0], // haut
        ];

        visited[row][col] = true;

        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (
                newRow >= 0 &&
                newRow < rows &&
                newCol >= 0 &&
                newCol < cols &&
                !visited[newRow][newCol] &&
                mapGrid[newRow][newCol].tileType !== TileType.Wall
            ) {
                this.dfs(mapGrid, newRow, newCol, visited);
            }
        }
    }

    verify50PercentAreGround(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;
        let countGround = 0;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType === TileType.Ground ) {
                    countGround++;
                }
            }
        }

        return countGround > (rows * cols) / 2; 
    }

    verifyEachDoorBetweenTwoWall(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;


        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType === TileType.ClosedDoor || mapGrid[r][c].tileType === TileType.OpenedDoor) {
                    
                    let isWallUp = (r - 1 < 0) ? true : (mapGrid[r - 1][c].tileType === TileType.Wall);
                    let isWallDown = (r + 1 >= rows) ? true : (mapGrid[r + 1][c].tileType === TileType.Wall);
                    let isWallLeft = (c - 1 < 0) ? true : (mapGrid[r][c - 1].tileType === TileType.Wall);
                    let isWallRight = (c + 1 >= cols) ? true : (mapGrid[r][c + 1].tileType === TileType.Wall);

                    if ((isWallUp && isWallDown) && (isWallLeft&&isWallRight)) {
                        return false;
                    }

                    if (isWallDown && !isWallUp) {
                        return false;
                    }

                    if (isWallUp && !isWallDown) {
                        return false;
                    }

                    if (isWallRight && !isWallLeft) {
                        return false;
                    }

                    if (isWallLeft && !isWallRight) {
                        return false;
                    }

                    if (!isWallUp && !isWallDown && !isWallLeft && !isWallRight) {
                        return false;
                    }

                }
            }
        }

        return true;
    }

}