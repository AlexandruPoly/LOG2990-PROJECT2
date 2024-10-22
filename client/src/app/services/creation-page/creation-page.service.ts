import { Injectable, WritableSignal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { ErrorService } from '@app/services/error/error.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

@Injectable({
    providedIn: 'root',
})
export class CreationPageService {
    selectedMap: WritableSignal<GameMapSummary | null>;
    selectedGame: GameMap | null;

    constructor(
        private router: Router,
        public dialog: MatDialog,
        private mapCommunicationService: MapCommunicationService,
        private errorService: ErrorService,
    ) {
        this.selectedMap = this.mapCommunicationService.selectedGame;
        this.selectedGame = null;
    }

    async createCharacter(): Promise<void> {
        if (!this.selectedMap()) {
            this.errorService.showError('Veuillez sélectionner une carte.');
            return;
        }

        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);
        dialogRef.afterClosed().subscribe(async (result) => {
            if (result) {
                const selectedGameMapID = this.selectedMap()?._id;

                if (selectedGameMapID) {
                    this.selectedGame = await this.mapCommunicationService.fetchFullGame(selectedGameMapID);
                    if (this.selectedGame?.isVisible) {
                        console.log('selectedGame', this.selectedGame);
                        this.router.navigate(['/loading'], {
                            state: { character: result.character, gameMap: this.selectedGame },
                        });
                        return;
                    }
                }
                this.errorService.showError("Cette carte n'est plus disponible. Veuillez en choisir une autre.");
            }
        });
    }

    onMapSelected(selectedMap: GameMapSummary) {
        this.mapCommunicationService.selectedGame.set(selectedMap);
    }
}
