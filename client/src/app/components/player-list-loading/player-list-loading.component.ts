import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { Character } from '@common/character';

@Component({
    selector: 'app-player-list-loading',
    standalone: true,
    templateUrl: './player-list-loading.component.html',
    styleUrls: ['./player-list-loading.component.scss'],
    imports: [CommonModule],
})
export class PlayerListLoadingComponent {
    constructor(public loadingPageService: LoadingPageService) {}
    select(character: Character) {
        if (!this.loadingPageService.selectedPlayer && this.loadingPageService.character.id !== character.id)
            this.loadingPageService.selectedPlayer = character;
        else this.loadingPageService.selectedPlayer = null;
    }
}
