import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CreateGameDialogComponent } from '@app/components/game-dialog/create-game-dialog.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapService } from '@app/services/game-map/game-map.service';
// import { ErrorService } from '@app/services/error/error.service';
// import { ConfirmService } from '@app/services/confirm/confirm.service';

@Injectable({
    providedIn: 'root',
})
export class AdminPageService {
    constructor(
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
    ) {}

    createNewGame(): void {
        const dialogRef = this.dialog.open(CreateGameDialogComponent);
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                const gameMap: GameMap = this.gameMapService.createGameMap(Number(result.mapSize), result.gameMode);
                this.router.navigate(['/edition'], { state: { gameMap } });
            }
        });
    }
}
