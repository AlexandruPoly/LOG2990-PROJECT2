import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CreateGameDialogComponent } from '@app/components/game-dialog/create-game-dialog.component';
import { GameMap } from '@app/interfaces/game-map';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
// import { ErrorService } from '@app/services/error/error.service';
// import { ConfirmService } from '@app/services/confirm/confirm.service'; 


@Injectable({
    providedIn: 'root',
})

export class AdminPageService {
    games = this.mapCommunicationService.gamesSummary;
    showConfirmDelete: boolean = false;
    gameToDelete: GameMapSummary | null = null;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        private router: Router,
        public dialog: MatDialog,
        private gameMapService: GameMapService,
        // private errorService: ErrorService,
    ) {}

    ngOnInit(): void {
        this.mapCommunicationService.fetchGameSummaries();
    }

    createNewGame(): void {
        const dialogRef = this.dialog.open(CreateGameDialogComponent);
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                const gameMap: GameMap = this.gameMapService.createGameMap(Number(result.mapSize), result.gameMode);
                this.router.navigate(['/edition'], { state: { gameMap } });
            }
        });
    }

    // async editGame(gameMap: GameMapSummary): Promise<void> {
    //     if (gameMap._id) {
    //         const fullGame = await this.mapCommunicationService.fetchFullGame(gameMap._id);

    //         if (fullGame) {
    //             this.router.navigate(['/edition'], { state: { gameMap: fullGame } });
    //         } 
    //     } else {
    //         this.errorService.showError("Game ID n'est pas définie.");
    //     }
    // }

    // confirmDeleteGame(gameMap: GameMapSummary): void {
    //     console.log('here');
    //     this.confirmService.showConfirm();
    //     this.gameToDelete = gameMap;
    // }

    // async onConfirmDelete(gameToDelete: GameMapSummary | null): Promise<void> {
    //     if(gameToDelete){
    //         await this.mapCommunicationService.delete(gameToDelete);
    //     }   
    //     this.gameToDelete = null;
    //     this.confirmService.showConfirm();
    // }

    // onCancelDelete(): void {
    //     this.gameToDelete = null;
    //     this.confirmService.hideConfirm();
    // }
}
