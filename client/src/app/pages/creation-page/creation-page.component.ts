import { Component } from '@angular/core';
//import { RouterLink } from '@angular/router';
import { MapComponent } from '@app/components/map/map.component';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { GameDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';    

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [MapComponent],
})
export class CreationPageComponent {

    images = [{src: "character1.png", name: "Perso1"}, 
        {src: "character2.png", name: "Perso2"}, 
        {src: "character3.png", name: "Perso3"}];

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