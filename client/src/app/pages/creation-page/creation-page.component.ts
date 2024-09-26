import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMap } from '@app/interfaces/game-map';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [
        CommonModule,
        MapListComponent,
        StarsBackgroundComponent, 
        EightBitButtonComponent,
        ErrorBoxComponent,
    ],
})
export class CreationPageComponent {
    selectedmap: GameMap | null;
    showErrorBox: boolean = false;
    errorMessage: string = 'Veuillez choisir une carte avant de continuer';

    constructor(
        private router: Router,
        public dialog: MatDialog,
    ) {}

    chooseCharacter(): void {
        if(!this.selectedmap) {
           this.showErrorBox = true;
            return;
        }

        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.router.navigate(['/loading'], {
                    // character: Character = this.characterService.createCharacter(
                    //     result.selectedSkin, 
                    //     result.playerName, 
                    //     result.attributes, 
                    //     result.d6Attribute, 
                    //     result.d4Attribute
                    // );
                    state: {
                        // character: Character,
                        playerName: result.playerName,
                        character: result.selectedCharacter,
                        bonus: result.bonus,
                        selectedGame: this.selectedmap,
                        d6Attribute: result.d6Attribute,
                        d4Attribute: result.d4Attribute,
                    },
                });
            }
        });
    }

    onMapSelected(selectedmap: GameMap) {
        this.selectedmap = selectedmap;
    }

    onClearError(): void {
        this.showErrorBox = false;
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
