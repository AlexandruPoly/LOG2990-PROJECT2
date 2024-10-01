import { CommonModule } from '@angular/common';
import { Component, WritableSignal } from '@angular/core';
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
    providers: [MapCommunicationService],
})
export class AdminPageComponent {
    errorMessage: string | null = null;
    showConfirmDelete: WritableSignal<string | null>;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
    ) {
        this.showConfirmDelete = this.mapCommunicationService.confirmDeleteMapID;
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

    onConfirm() {
        this.mapCommunicationService.confirmAction();
        this.showConfirmDelete.set(null);
    }

    onCancelDelete(): void {
        this.showConfirmDelete.set(null);
        this.mapCommunicationService.resetConfirmation();
    }

    toggleVisibility(gameMap: GameMapSummary): void {
        this.mapCommunicationService.toggleVisibility(gameMap);
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }

    onClearError(): void {
        this.mapCommunicationService.errorMessage = null;
        this.errorMessage = null;
    }

    onReceiveError(message: string | null) {
        this.errorMessage = message;
    }

    hasErrorMessage(): boolean {
        if (this.mapCommunicationService.errorMessage) {
            return true;
        } else {
            return false;
        }
    }

    getErrorMessage(): string {
        if (this.mapCommunicationService.errorMessage) {
            return this.mapCommunicationService.errorMessage;
        } else {
            return '';
        }
    }
}
