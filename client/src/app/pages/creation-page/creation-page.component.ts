import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { GameDialogComponent } from '@app/pages/creation-page/character-creation-dialog.component';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [MapListComponent],
})
export class CreationPageComponent {
    games: unknown[] = [];

    constructor(
        private router: Router,
        public dialog: MatDialog,
    ) {}

    SelectedGame: unknown = null;

    chooseCharacter(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.router.navigate(['/home'], { state: { mapSize: result.mapSize, gameMode: result.gameMode } });
                ('');
            }
        });
    }
}
