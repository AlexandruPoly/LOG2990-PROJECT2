import { CommonModule } from '@angular/common';
import { Component, Signal } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { MapListComponent } from '@app/components/map-list/map-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameMapSummary } from '@app/interfaces/game-map-summary';
import { CreationPageService } from '@app/services/creation-page/creation-page.service';
import { ReturnService } from '@app/services/return/return.service';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [CommonModule, MapListComponent, StarsBackgroundComponent, EightBitButtonComponent, ReturnButtonComponent, ErrorBoxComponent],
})
export class CreationPageComponent {
    selectedMap: Signal<GameMapSummary | null>;

    constructor(
        private creationPageService: CreationPageService,
        private returnService: ReturnService,
    ) {
        this.selectedMap = creationPageService.selectedMap;
    }

    async createCharacter(): Promise<void> {
        await this.creationPageService.createCharacter();
    }

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}
