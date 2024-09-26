import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { ValidationFields } from '@app/interfaces/validation-fields';
import { Tile } from '@app/interfaces/tile';
import { TileType } from 'src/const/const-tile';

@Injectable({
    providedIn: 'root',
})
export class GameValidationService {
    validateGameData(game: GameMap, numberSpawnPointToPlace: number): { isValid: boolean; errorMessage: string; fields: ValidationFields } {
        let errorMessage = 'Vous devez corriger la/les erreur(s) suivante(s):<br><br>';
        let isValid = true;

        const fields: ValidationFields = {
            isNameInvalid: false,
            isDescriptionInvalid: false,
        };

        if (!game.mapName || game.mapName.trim() === '') {
            errorMessage += '• Un nom de jeu valide est requis.<br>';
            fields.isNameInvalid = true;
            isValid = false;
        }
        if (!game.mapComment || game.mapComment.trim() === '') {
            errorMessage += '• Une description de jeu valide est requise.<br>';
            fields.isDescriptionInvalid = true;
            isValid = false;
        }
        if (numberSpawnPointToPlace !== 0) {
            errorMessage += '• Tous les points de spawn doivent être placés.<br>';
            isValid = false;
        }

        if (!this.verifyEachDoorBetweenTwoWall(game.mapGrid)) {
            errorMessage += '• Chaque porte doit être entre deux murs.<br>';
            isValid = false;
        }

        if (!this.verifyAllTilesAreAccessible(game.mapGrid)) {
            errorMessage += '• Toutes les cases ne sont pas accessibles.<br>';
            isValid = false;
        }

        if (!this.verify50PercentAreGround(game.mapGrid)) {
            errorMessage += '• Il doit y avoir 50% de sol.';
            isValid = false;
        }

        return { isValid, errorMessage, fields };
    }

    private verifyAllTilesAreAccessible(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;
        const visited = Array.from({ length: rows }, () => Array(cols).fill(false));

        // Trouver la case de départ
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

        // Vérifie si que des murs
        if (startRow === -1) return false;

        // DFS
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

    private verify50PercentAreGround(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;
        let countGround = 0;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType === TileType.Ground || mapGrid[r][c].tileType === TileType.Ice || mapGrid[r][c].tileType === TileType.Water) {
                    countGround++;
                }
            }
        }

        return countGround > (rows * cols) / 2;
    }

    private verifyEachDoorBetweenTwoWall(mapGrid: Tile[][]): boolean {
        if (!mapGrid || mapGrid.length === 0) return false;

        const rows = mapGrid.length;
        const cols = mapGrid[0].length;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (mapGrid[r][c].tileType === TileType.ClosedDoor || mapGrid[r][c].tileType === TileType.OpenedDoor) {
                    if (!this.verifyDoorBetweenTwoWall(mapGrid, r, c, rows, cols)) {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    private verifyDoorBetweenTwoWall(mapGrid: Tile[][], r: number, c: number, rows: number, cols: number): boolean {
        const isWallUp = r - 1 < 0 ? 1 : mapGrid[r - 1][c].tileType === TileType.Wall ? 1 : 0;
        const isWallDown = r + 1 >= rows ? 1 : mapGrid[r + 1][c].tileType === TileType.Wall ? 1 : 0;
        const isWallLeft = c - 1 < 0 ? 1 : mapGrid[r][c - 1].tileType === TileType.Wall ? 1 : 0;
        const isWallRight = c + 1 >= cols ? 1 : mapGrid[r][c + 1].tileType === TileType.Wall ? 1 : 0;

        const totalWall = isWallDown + isWallLeft + isWallRight + isWallUp;

        if (totalWall !== 2) {
            return false;
        } else if (!((isWallUp && isWallDown) || (isWallLeft && isWallRight))) {
            return false;
        } else {
            return true;
        }
    }
}
