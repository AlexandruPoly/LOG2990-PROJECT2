import { Component, Input } from '@angular/core';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { Character } from '@common/character';

@Component({
    selector: 'app-game-view-character-info',
    templateUrl: './game-view-character-info.component.html',
    styleUrls: ['./game-view-character-info.component.scss'],
    standalone: true,
})
export class GameViewCharacterInfoComponent {
    @Input() character: Character;

    constructor(private gamePageService: GamePageService) {}

    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }

    translate(stat: string): string {
        if (stat === 'damage') {
            return 'Attaque';
        } else {
            return 'Défense';
        }
    }
}
