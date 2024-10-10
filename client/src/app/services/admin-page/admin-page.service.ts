import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CreateGameDialogComponent } from '@app/components/game-dialog/create-game-dialog.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

@Injectable({
    providedIn: 'root',
})

export class AdminPageService {
    errorMessage: string | null;
    games = this.mapCommunicationService.gamesSummary;
    showConfirmDelete: boolean = false;
    gameToDelete: GameMapSummary | null = null;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
    ) {}

    ngOnInit(): void {
        this.mapCommunicationService.fetchGameSummaries();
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

    async editGame(gameMap: GameMapSummary): Promise<void> {
        if (gameMap._id) {
            const fullGame = await this.mapCommunicationService.fetchFullGame(gameMap._id);

            if (fullGame) {
                this.router.navigate(['/edition'], { state: { gameMap: fullGame } });
            } else {
                this.errorMessage = this.mapCommunicationService.errorMessage;
            }
        } else {
            this.errorMessage = "Game ID n'est pas définie.";
        }
    }

    confirmDeleteGame(gameMap: GameMapSummary): void {
        this.showConfirmDelete = true;
        this.gameToDelete = gameMap;
    }

    async onConfirmDelete(gameToDelete: GameMapSummary | null): Promise<void> {
        this.showConfirmDelete = false;

        if (gameToDelete) {
            await this.mapCommunicationService.delete(gameToDelete);
        }
        this.showConfirmDelete = false;
        this.gameToDelete = null;
        this.gameToDelete = null;
    }

    onCancelDelete(): void {
        this.showConfirmDelete = false;
        this.gameToDelete = null;
    }

    toggleVisibility(gameMap: GameMapSummary): void {
        this.mapCommunicationService.toggleVisibility(gameMap);
    }

    onClearError(): void {
        this.errorMessage = null;
    }
}
