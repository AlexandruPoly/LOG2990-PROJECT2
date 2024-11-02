import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { Character } from '@common/character';

@Component({
    selector: 'app-player-list-loading',
    standalone: true,
    templateUrl: './player-list-loading.component.html',
    styleUrls: ['./player-list-loading.component.scss'],
    imports: [CommonModule, EightBitButtonComponent],
})
export class PlayerListLoadingComponent {
    constructor(private _loadingPageService: LoadingPageService) {}

    get loadingPageService(): LoadingPageService {
        return this._loadingPageService;
    }

    select(character: Character) {
        if (!character.isAdmin && this.loadingPageService.selectedPlayer?.id !== character.id) this.loadingPageService.selectedPlayer = character;
        else this.loadingPageService.selectedPlayer = null;
    }
}
