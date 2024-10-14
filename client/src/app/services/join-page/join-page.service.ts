import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
// import { ErrorService } from '@app/services/error/error.service';
// import { ConfirmService } from '@app/services/confirm/confirm.service';

@Injectable({
    providedIn: 'root',
})
export class JoinPageService {
    games = this.mapCommunicationService.gamesSummary;
    gameToDelete: GameMapSummary | null = null;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        public dialog: MatDialog,
    ) {}

    async createCharacter(): Promise<void> {
        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);
        dialogRef.afterClosed().subscribe(async (result) => {});
    }
}
