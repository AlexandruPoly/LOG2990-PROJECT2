import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { StarsBackgroundComponent } from "../../components/stars-background/stars-background.component";
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [MapListComponent, StarsBackgroundComponent, EightBitButtonComponent],
})
export class CreationPageComponent {
    games: unknown[] = [];
    selectedGame: unknown = null;

    constructor(
        private router: Router,
        public dialog: MatDialog,
    ) {}

    chooseCharacter(): void {
        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.router.navigate(['/game'], { state: { mapSize: result.mapSize, gameMode: result.gameMode } });
            }
        });
    }
}
