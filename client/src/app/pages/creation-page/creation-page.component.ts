import { CommonModule } from '@angular/common';
import { Component, WritableSignal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { CharacterService } from '@app/services/character/character.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [CommonModule, MapListComponent, StarsBackgroundComponent, EightBitButtonComponent, ReturnButtonComponent, ErrorBoxComponent],
})
export class CreationPageComponent {
    selectedMap: WritableSignal<GameMapSummary | null>;
    showErrorBox: boolean = false;
    errorMessage: string = 'Veuillez choisir une carte avant de continuer';
    character: Character;
    selectedGame: GameMap | null;

    constructor(
        private router: Router,
        public dialog: MatDialog,
        private characterService: CharacterService,
        private mapCommunicationService: MapCommunicationService,
    ) {
        this.selectedMap = this.mapCommunicationService.selectedGame;
        this.selectedGame = null;
    }

    async createCharacter(): Promise<void> {
        if (this.selectedMap() == null) {
            this.showErrorBox = true;
        } else {
            const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    const selectedGameMapID = this.selectedMap()?._id;

                    if (selectedGameMapID) {
                        this.selectedGame = await this.mapCommunicationService.fetchFullGame(selectedGameMapID);
                    }
                    if (this.selectedGame?.isVisible) {
                        this.character = this.characterService.createCharacter(
                            result.playerName,
                            result.selectedSkin,
                            result.attributes,
                            result.d6Attribute,
                            result.d4Attribute,
                        );
                        this.router.navigate(['/loading'], {
                            state: { character: this.character, gameMap: this.selectedGame },
                        });
                    } else {
                        this.errorMessage = "La carte n'est plus disponbile. Veuillez en choisir une autre.";
                        this.showErrorBox = true;
                    }
                }
            });
        }
    }

    onClearError(): void {
        this.showErrorBox = false;
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
