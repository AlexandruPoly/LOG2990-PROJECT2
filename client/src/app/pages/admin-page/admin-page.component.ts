import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { AdminPageService } from '@app/services/admin-page/admin-page.service';
import { ReturnService } from '@app/services/return/return.service';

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
export class AdminPageComponent {
    constructor(
        private adminPageService: AdminPageService,
        private returnService: ReturnService,
    ) {}

    createNewGame(): void {
        this.adminPageService.createNewGame();
    }

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}
