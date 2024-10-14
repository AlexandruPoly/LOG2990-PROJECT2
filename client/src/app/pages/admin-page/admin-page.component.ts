import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { AdminPageService } from '@app/services/admin-page/admin-page.service';

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        EightBitButtonComponent,
        StarsBackgroundComponent,
        ConfirmBoxComponent,
        ErrorBoxComponent,
        ReturnButtonComponent,
        MapListComponent,
    ],
})
export class AdminPageComponent implements OnInit {
    games = this.mapCommunicationService.gamesSummary;
    showConfirmDelete: boolean = false;
    gameToDelete: GameMapSummary | null = null;

    constructor(
        private mapCommunicationService: MapCommunicationService,
        private adminPageService: AdminPageService,
    ) {}

    ngOnInit(): void {
        this.mapCommunicationService.fetchGameSummaries();
    }

    createNewGame(): void {
        this.adminPageService.createNewGame();
    }

    // confirmDeleteGame(gameMap: GameMapSummary): void {
    //     this.showConfirmDelete = true;
    //     this.gameToDelete = gameMap;
    // }

    // async onConfirmDelete(gameToDelete: GameMapSummary | null): Promise<void> {
    //     await this.adminPageService.onConfirmDelete(gameToDelete);
    // }

    // onCancelDelete(): void {
    //     this.adminPageService.onCancelDelete();
    // }
}
