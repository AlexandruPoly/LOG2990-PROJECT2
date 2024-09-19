import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { GameMap } from '@app/interfaces/game-map';
import { StarsBackgroundComponent } from '../../components/stars-background/stars-background.component';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [MapListComponent, StarsBackgroundComponent, EightBitButtonComponent],
})
export class CreationPageComponent {
    selectedmap: GameMap | null;

    constructor(
        private router: Router,
        public dialog: MatDialog,
    ) {}

    chooseCharacter(): void {
        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            console.log(this.selectedmap);
            if (result) {
                this.router.navigate(['/game'], {
                    state: {
                        playerName: result.playerName,
                        character: result.selectedCharacter,
                        bonus: result.bonus,
                        selectedGame: this.selectedmap,
                        d6Attribute: result.d6Attribute,
                        d4Attribute: result.d4Attribute,
                    },
                });
                const navigation = this.router.getCurrentNavigation();
                console.log(navigation?.extras.state);
            }
        });
    }

    onMapSelected(selectedmap: GameMap) {
        this.selectedmap = selectedmap;
        console.log(this.selectedmap);
    }
}
