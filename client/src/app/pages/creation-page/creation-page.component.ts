import { Component } from '@angular/core';
//import { RouterLink } from '@angular/router';
import { MapComponent } from '@app/components/map/map.component';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { GameDialogComponent } from '@app/pages/creation-page/character-creation-dialog.component';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [MapComponent],
})
export class CreationPageComponent {

    games: any[] = [];  

    constructor(
        private router: Router,
        public dialog: MatDialog
      ) {}
    
    SelectedGame: any = null;

    chooseCharacter(): void {
        const dialogRef = this.dialog.open(GameDialogComponent);
    
        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.router.navigate(['/home'], { state: { mapSize: result.mapSize, gameMode: result.gameMode } });""
          }
        });
      }
    
}