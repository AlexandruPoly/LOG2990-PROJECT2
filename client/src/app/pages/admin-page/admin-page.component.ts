import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { CreateGameDialogComponent } from '@app/components/game-dialog/create-game-dialog.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { MapService } from '@app/services/map.service';
const HTTP_STATUS_NOT_FOUND = 404;

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        MatTooltip,
        MatDialogModule,
        EightBitButtonComponent,
        StarsBackgroundComponent,
        ConfirmBoxComponent,
        ErrorBoxComponent,
        ReturnButtonComponent,
    ],
})
export class AdminPageComponent implements OnInit {
    errorMessage: string;
    games = this.mapService.maps;
    showConfirmDelete: boolean = false;
    showErrorBox: boolean = false;
    gameToDelete: GameMap | null = null;

    constructor(
        private mapService: MapService,
        private http: HttpClient,
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
    ) {}

    ngOnInit(): void {
        this.mapService.fetchGames();
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(CreateGameDialogComponent);
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                const gameMap: GameMap = this.gameMapService.createGameMap(Number(result.mapSize), result.gameMode);
                this.router.navigate(['/edition'], { state: { gameMap } });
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
        this.router.navigate(['/edition'], { state: { gameMap } });
    }

    confirmDeleteGame(gameMap: GameMap): void {
        this.showConfirmDelete = true;
        this.gameToDelete = gameMap;
    }

    onConfirmDelete(): void {
        if (this.gameToDelete) {
            const gameId = this.gameToDelete._id;
            this.http.delete(`http://localhost:3000/api/games/${gameId}`).subscribe(
                () => {
                    const updatedGames = this.games().filter((g) => g._id !== gameId);
                    this.games.set(updatedGames);
                    this.showConfirmDelete = false;
                    this.gameToDelete = null;
                },
                (error) => {
                    if (error.status === HTTP_STATUS_NOT_FOUND) {
                        this.errorMessage = 'Le jeu a déjà été supprimé.';
                    } else {
                        this.errorMessage = 'Une erreur est survenue lors de la suppression du jeu.';
                    }
                    this.showErrorBox = true;
                    this.showConfirmDelete = false;
                    this.gameToDelete = null;
                },
            );
        }
    }

    onClearError(): void {
        this.errorMessage = '';
        this.showErrorBox = false;
        this.mapService.fetchGames();
    }

    onCancelDelete(): void {
        this.showConfirmDelete = false;
        this.gameToDelete = null;
    }

    toggleVisibility(gameMap: GameMap): void {
        gameMap.isVisible = !gameMap.isVisible;
        this.http.put(`http://localhost:3000/api/games/${gameMap._id}`, gameMap).subscribe();
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
