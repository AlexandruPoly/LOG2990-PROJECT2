import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { GameDialogComponent } from '@app/components/game-dialog/game-dialog.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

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
    errorMessage: string | null;
    games = this.mapCommunicationService.maps;
    showConfirmDelete: boolean = false;
    gameToDelete: GameMap | null = null;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
    ) {}

    ngOnInit(): void {
        this.mapCommunicationService.fetchGames();
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);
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

    async onConfirmDelete(gameToDelete: GameMap | null): Promise<void> {
        this.showConfirmDelete = false;

        if (gameToDelete) {
            this.errorMessage = await this.mapCommunicationService.delete(gameToDelete);
        }
        this.showConfirmDelete = false;
        this.gameToDelete = null;
        this.gameToDelete = null;
    }

    onCancelDelete(): void {
        this.showConfirmDelete = false;
        this.gameToDelete = null;
    }

    toggleVisibility(gameMap: GameMap): void {
        this.mapCommunicationService.toggleVisibility(gameMap);
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }

    onClearError(): void {
        this.errorMessage = null;
    }
}
