import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameDialogComponent } from '@app/components/game-dialog/game-dialog.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapService } from '@app/services/game-map.service';
@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [CommonModule, MatTooltip, MatDialogModule, EightBitButtonComponent, StarsBackgroundComponent],
})
export class AdminPageComponent implements OnInit {
    games: GameMap[] = [];
    errorMessage: string | null = null;

    constructor(
        private http: HttpClient,
        private router: Router,
        public dialog: MatDialog,
        private mapService: GameMapService
    ) {}

    ngOnInit(): void {
        this.fetchGames();
    }

    fetchGames(): void {
        this.http.get<GameMap[]>('http://localhost:3000/api/games').subscribe((data) => {
            this.games = data;
            this.errorMessage = null;
        });
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                const gameMap: GameMap = this.mapService.createGameMap(Number(result.mapSize), result.gameMode)
                console.log (gameMap);
                this.router.navigate(['/edit-game'], { state: { gameMap } });
            }
        });
    }

    importGames(): void {
        // TODO
    }

    exportGames(): void {
        // TODO
    }

    editGame(gameMap: GameMap): void {
        this.router.navigate(['/edit-game'], { state: { gameMap } });
    }

    deleteGame(gameMap: GameMap): void {
        this.http.delete(`http://localhost:3000/api/games/${gameMap._id}`).subscribe(() => {
            this.games = this.games.filter((g) => g._id !== gameMap._id);
        });
    }

    toggleVisibility(gameMap: GameMap): void {
        gameMap.isVisible = !gameMap.isVisible;
        this.http.put(`http://localhost:3000/api/games/${gameMap._id}`, gameMap).subscribe();
    }
}
