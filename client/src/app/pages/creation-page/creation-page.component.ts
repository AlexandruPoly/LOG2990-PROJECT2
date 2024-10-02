import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { CharacterService } from '@app/services/character/character.service';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [CommonModule, MapListComponent, StarsBackgroundComponent, EightBitButtonComponent, ReturnButtonComponent, ErrorBoxComponent],
})
export class CreationPageComponent {
    selectedMap: GameMapSummary | null;
    showErrorBox: boolean = false;
    errorMessage: string = 'Veuillez choisir une carte avant de continuer';
    character: Character;

    constructor(
        private router: Router,
        public dialog: MatDialog,
        private characterService: CharacterService,
    ) {}

    createCharacter(): void {
        if (!this.selectedMap) {
            this.showErrorBox = true;
            return;
        }

        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.character = this.characterService.createCharacter(
                    result.playerName,
                    result.selectedSkin,
                    result.attributes,
                    result.d6Attribute,
                    result.d4Attribute,
                );
                this.router.navigate(['/loading'], {
                    state: { character: this.character, gameMap: this.selectedMap },
                });
            }
        });
    }

    onMapSelected(selectedMap: GameMapSummary) {
        this.selectedMap = selectedMap;
    }

    onClearError(): void {
        this.showErrorBox = false;
        this.errorMessage = '';
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
