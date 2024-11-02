import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { Character } from '@common/character';
import { WIN_CONDITION } from 'src/const/const-game-map';

@Component({
    selector: 'app-player-list-game-view',
    templateUrl: './player-list-game-view.component.html',
    styleUrls: ['./player-list-game-view.component.scss'],
    imports: [CommonModule],
    standalone: true,
})
export class PlayerListGameViewComponent {
    @Input() characterList: Character[];
    @Input() currentCharacter: Character;
    readonly combatsToWin = WIN_CONDITION;
    constructor(private gamePageService: GamePageService) {}

    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }
}
