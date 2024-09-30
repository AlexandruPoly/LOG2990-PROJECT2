import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { CreateGameDialogComponent } from '@app/components/game-dialog/create-game-dialog.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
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
        MapListComponent,
    ],
})
export class AdminPageComponent implements OnInit {
    errorMessage: string | null = null;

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

    importGames(): void {
        // TODO
    }

    exportGames(): void {
        // TODO
    }

    // async editGame(gameMap: GameMapSummary): Promise<void> {
    //     if (gameMap._id) {
    //         const fullGame = await this.mapCommunicationService.fetchFullGame(gameMap._id);

    //         if (fullGame) {
    //             this.router.navigate(['/edition'], { state: { gameMap: fullGame } });
    //         } else {
    //             this.errorMessage = this.mapCommunicationService.errorMessage;
    //         }
    //     } else {
    //         this.errorMessage = "Game ID n'est pas définie.";
    //     }
    // }

    confirmDeleteGame(gameMap: GameMapSummary): void {
        this.showConfirmDelete = true;
        this.gameToDelete = gameMap;
    }

    async onConfirmDelete(gameToDelete: GameMapSummary | null): Promise<void> {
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

    toggleVisibility(gameMap: GameMapSummary): void {
        this.mapCommunicationService.toggleVisibility(gameMap);
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }

    onClearError(): void {
        this.errorMessage = null;
    }

    onReceiveError(message: string | null) {
        this.errorMessage = message;
    }
}
